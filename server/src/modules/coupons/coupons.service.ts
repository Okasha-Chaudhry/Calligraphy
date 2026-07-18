import { Coupon } from "../../models/Coupon.model.js";
import { Product } from "../../models/Product.model.js";
import { AppError } from "../../utils/AppError.js";
import { priceCartItems } from "../cart/cart.service.js";
import type { CartItemInput } from "../cart/cart.validation.js";
import type { CreateCouponInput, ListCouponsQuery, UpdateCouponInput } from "./coupons.validation.js";

export interface CouponApplication {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  subtotal: number;
  discount: number;
  total: number;
}

async function couponAppliesToCart(
  appliesTo: { categories: string[]; products: string[]; collections: string[] },
  items: CartItemInput[]
): Promise<boolean> {
  if (appliesTo.categories.length === 0 && appliesTo.products.length === 0 && appliesTo.collections.length === 0) {
    return true; // empty scope = store-wide
  }

  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } }).select("category collections");

  return products.some(
    (product) =>
      appliesTo.products.includes(product.id) ||
      appliesTo.categories.includes(product.category.toString()) ||
      product.collections.some((c) => appliesTo.collections.includes(c.toString()))
  );
}

export async function validateCouponForCart(code: string, items: CartItemInput[]): Promise<CouponApplication> {
  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon || !coupon.isActive) {
    throw new AppError("VALIDATION_ERROR", "Invalid or inactive coupon code");
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    throw new AppError("VALIDATION_ERROR", "This coupon is not active yet");
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    throw new AppError("VALIDATION_ERROR", "This coupon has expired");
  }
  if (coupon.usageLimit !== undefined && coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError("VALIDATION_ERROR", "This coupon has reached its usage limit");
  }

  const priced = await priceCartItems(items);
  if (!priced.isValid) {
    throw new AppError("CONFLICT", "Cart contains unavailable items; re-validate your cart first");
  }

  const appliesTo = {
    categories: (coupon.appliesTo?.categories ?? []).map(String),
    products: (coupon.appliesTo?.products ?? []).map(String),
    collections: (coupon.appliesTo?.collections ?? []).map(String),
  };
  const applies = await couponAppliesToCart(appliesTo, items);
  if (!applies) {
    throw new AppError("VALIDATION_ERROR", "This coupon does not apply to the items in your cart");
  }

  if (coupon.minOrderValue && priced.subtotal < coupon.minOrderValue) {
    throw new AppError("VALIDATION_ERROR", `Order subtotal must be at least ${coupon.minOrderValue} to use this coupon`);
  }

  let discount =
    coupon.discountType === "percentage" ? Math.round(priced.subtotal * (coupon.discountValue / 100)) : coupon.discountValue;
  if (coupon.maxDiscountAmount) discount = Math.min(discount, coupon.maxDiscountAmount);
  discount = Math.min(discount, priced.subtotal);

  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    subtotal: priced.subtotal,
    discount,
    total: priced.subtotal - discount,
  };
}

export async function listCoupons(query: ListCouponsQuery) {
  const [items, total] = await Promise.all([
    Coupon.find()
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    Coupon.countDocuments(),
  ]);
  return { items, total };
}

export async function createCoupon(input: CreateCouponInput) {
  const code = input.code.toUpperCase();
  const existing = await Coupon.findOne({ code });
  if (existing) throw new AppError("CONFLICT", "A coupon with this code already exists");
  return Coupon.create({ ...input, code });
}

export async function updateCoupon(id: string, input: UpdateCouponInput) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new AppError("NOT_FOUND", "Coupon not found");

  if (input.code && input.code.toUpperCase() !== coupon.code) {
    const clash = await Coupon.findOne({ code: input.code.toUpperCase(), _id: { $ne: id } });
    if (clash) throw new AppError("CONFLICT", "A coupon with this code already exists");
    coupon.code = input.code.toUpperCase();
  }

  const rest = { ...input };
  delete rest.code;
  coupon.set(rest);
  await coupon.save();
  return coupon;
}

export async function deleteCoupon(id: string): Promise<void> {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new AppError("NOT_FOUND", "Coupon not found");
  await coupon.deleteOne();
}
