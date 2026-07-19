import crypto from "node:crypto";
import mongoose, { type ClientSession } from "mongoose";
import { Order, type OrderAttrs } from "../../models/Order.model.js";
import { Product } from "../../models/Product.model.js";
import { Coupon } from "../../models/Coupon.model.js";
import { AppError } from "../../utils/AppError.js";
import { getSettings } from "../../lib/settings.js";
import { priceCartItems } from "../cart/cart.service.js";
import { validateCouponForCart } from "../coupons/coupons.service.js";
import type {
  CreateOrderInput,
  ListAdminOrdersQuery,
  UpdateFulfillmentInput,
  UpdatePaymentInput,
} from "./orders.validation.js";

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `KH-${datePart}-${randomPart}`;
}

function resolveShippingFee(
  settings: { shippingRules: { region: string; flatFee: number; freeShippingThreshold?: number | null }[] },
  country: string,
  chargeableSubtotal: number
): number {
  const rule = settings.shippingRules.find((r) => r.region.toUpperCase() === country.toUpperCase());
  if (!rule) return 0;
  if (rule.freeShippingThreshold != null && chargeableSubtotal >= rule.freeShippingThreshold) return 0;
  return rule.flatFee;
}

async function decrementStockForOrder(
  priced: Awaited<ReturnType<typeof priceCartItems>>,
  session: ClientSession
): Promise<void> {
  for (const item of priced.items) {
    const product = priced.productDocs.get(item.productId);
    if (!product) continue;

    if (product.variants.length > 0) {
      const entries = Object.entries(item.selectedOptions);
      const variant = product.variants.find((v) => {
        if (v.optionValues.size !== entries.length) return false;
        return entries.every(([key, value]) => v.optionValues.get(key) === value);
      });
      if (!variant) continue;

      const result = await Product.updateOne(
        { _id: product._id, "variants.sku": variant.sku, "variants.stock": { $gte: item.quantity } },
        { $inc: { "variants.$.stock": -item.quantity } },
        { session }
      );
      if (result.modifiedCount === 0) {
        throw new AppError("CONFLICT", `${item.name} is no longer in sufficient stock`);
      }
    } else if (product.trackInventory) {
      const result = await Product.updateOne(
        { _id: product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { session }
      );
      if (result.modifiedCount === 0) {
        throw new AppError("CONFLICT", `${item.name} is no longer in sufficient stock`);
      }
    }
  }
}

export async function createOrder(input: CreateOrderInput, userId: string | undefined) {
  if (!userId && !input.guestEmail) {
    throw new AppError("VALIDATION_ERROR", "guestEmail is required for guest checkout");
  }

  const priced = await priceCartItems(input.items);
  if (!priced.isValid) {
    throw new AppError("CONFLICT", "Some items in your cart are no longer available or in stock");
  }

  let discount = 0;
  let couponSnapshot: OrderAttrs["coupon"];
  if (input.couponCode) {
    const applied = await validateCouponForCart(input.couponCode, input.items);
    discount = applied.discount;
    couponSnapshot = { code: applied.code, discountType: applied.discountType, discountValue: applied.discountValue };
  }

  const settings = await getSettings();
  const chargeableSubtotal = priced.subtotal - discount;
  const shippingFee = resolveShippingFee(settings, input.shippingAddress.country, chargeableSubtotal);
  const tax = Math.round(chargeableSubtotal * (settings.taxRate / 100));
  const total = chargeableSubtotal + shippingFee + tax;

  let orderNumber = generateOrderNumber();
  for (let attempt = 0; attempt < 5 && (await Order.exists({ orderNumber })); attempt++) {
    orderNumber = generateOrderNumber();
  }

  // Stock decrement, coupon usage, and order creation must all succeed or all roll
  // back together — otherwise a failure partway through (e.g. a stock race on a later
  // item) would leave inventory decremented or a coupon "used" with no order to show
  // for it.
  const session = await mongoose.startSession();
  try {
    const order = await session.withTransaction(async () => {
      await decrementStockForOrder(priced, session);

      if (input.couponCode) {
        await Coupon.updateOne(
          { code: input.couponCode.toUpperCase() },
          { $inc: { usedCount: 1 } },
          { session }
        );
      }

      const [created] = await Order.create(
        [
          {
            orderNumber,
            user: userId ?? null,
            guestEmail: userId ? undefined : input.guestEmail,
            items: priced.items.map((item) => ({
              product: item.productId,
              name: item.name,
              image: item.image,
              sku: item.sku,
              selectedOptions: item.selectedOptions,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              subtotal: item.subtotal,
            })),
            shippingAddress: input.shippingAddress,
            billingAddress: input.billingAddress,
            pricing: {
              subtotal: priced.subtotal,
              discount,
              shippingFee,
              tax,
              total,
              currency: settings.currency,
            },
            coupon: couponSnapshot,
            payment: {
              provider: "stripe",
              paymentIntentId: input.paymentIntentId,
              status: "pending",
            },
            customerNote: input.customerNote,
            statusHistory: [{ status: "pending", changedAt: new Date() }],
          },
        ],
        { session }
      );
      return created;
    });

    return order;
  } finally {
    await session.endSession();
  }
}

export async function listMyOrders(userId: string, page: number, limit: number) {
  const filter = { user: userId };
  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, total };
}

async function findOwnedOrder(orderNumber: string, ctx: { userId?: string; email?: string }) {
  const order = await Order.findOne({ orderNumber }).populate<{ user: { id: string; email: string } | null }>(
    "user",
    "email"
  );
  if (!order) throw new AppError("NOT_FOUND", "Order not found");

  const ownerEmail = order.user?.email ?? order.guestEmail;
  const isOwner = (ctx.userId && order.user && order.user.id === ctx.userId) || (!!ctx.email && ownerEmail === ctx.email);

  if (!isOwner) throw new AppError("NOT_FOUND", "Order not found");
  return order;
}

export async function getOrderByNumber(orderNumber: string, ctx: { userId?: string; email?: string }) {
  return findOwnedOrder(orderNumber, ctx);
}

export async function trackOrder(orderNumber: string, email: string) {
  return findOwnedOrder(orderNumber, { email });
}

export async function getInvoiceUrl(orderNumber: string, ctx: { userId?: string; email?: string }): Promise<string> {
  const order = await findOwnedOrder(orderNumber, ctx);
  if (!order.invoiceUrl) throw new AppError("NOT_FOUND", "Invoice not yet generated for this order");
  return order.invoiceUrl;
}

export async function listAllOrders(query: ListAdminOrdersQuery) {
  const filter: Record<string, unknown> = {};
  if (query.paymentStatus) filter["payment.status"] = query.paymentStatus;
  if (query.fulfillmentStatus) filter["fulfillment.status"] = query.fulfillmentStatus;

  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    Order.countDocuments(filter),
  ]);
  return { items, total };
}

export async function updateOrderFulfillment(id: string, input: UpdateFulfillmentInput, adminUserId: string) {
  const order = await Order.findById(id);
  if (!order) throw new AppError("NOT_FOUND", "Order not found");

  // `fulfillment`/`payment` are plain nested objects with defaulted subfields — Mongoose
  // always materializes them, but InferSchemaType marks the parent path optional.
  const fulfillment = order.fulfillment!;
  fulfillment.status = input.status;
  if (input.carrier !== undefined) fulfillment.carrier = input.carrier;
  if (input.trackingNumber !== undefined) fulfillment.trackingNumber = input.trackingNumber;
  if (input.trackingUrl !== undefined) fulfillment.trackingUrl = input.trackingUrl;
  if (input.status === "shipped" && !fulfillment.shippedAt) fulfillment.shippedAt = new Date();
  if (input.status === "delivered" && !fulfillment.deliveredAt) fulfillment.deliveredAt = new Date();

  order.statusHistory.push({ status: input.status, note: input.note, changedAt: new Date(), changedBy: adminUserId });

  await order.save();
  return order;
}

export async function updateOrderPayment(id: string, input: UpdatePaymentInput, adminUserId: string) {
  const order = await Order.findById(id);
  if (!order) throw new AppError("NOT_FOUND", "Order not found");

  const payment = order.payment!;
  payment.status = input.status;
  if (input.method !== undefined) payment.method = input.method;
  if (input.status === "paid" && !payment.paidAt) payment.paidAt = new Date();

  order.statusHistory.push({ status: `payment:${input.status}`, note: input.note, changedAt: new Date(), changedBy: adminUserId });

  await order.save();
  return order;
}
