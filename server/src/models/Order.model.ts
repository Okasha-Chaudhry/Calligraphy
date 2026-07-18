import { Schema, model, type InferSchemaType } from "mongoose";
import { addressSchema } from "./shared/address.schema.js";

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    // Not `required`: a snapshot of the product's thumbnail at order time, but a product
    // can legitimately have zero images (Mongoose also treats "" as failing `required`
    // for strings, which an imageless product would always hit).
    image: { type: String, default: "" },
    sku: { type: String, required: true },
    selectedOptions: { type: Map, of: String, default: {} },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new Schema(
  {
    status: { type: String, required: true },
    note: { type: String },
    changedAt: { type: Date, default: () => new Date() },
    changedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null },
    guestEmail: { type: String, trim: true, lowercase: true },
    items: { type: [orderItemSchema], required: true, validate: (v: unknown[]) => v.length > 0 },
    shippingAddress: { type: addressSchema, required: true },
    billingAddress: { type: addressSchema, required: true },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      discount: { type: Number, required: true, default: 0, min: 0 },
      shippingFee: { type: Number, required: true, default: 0, min: 0 },
      tax: { type: Number, required: true, default: 0, min: 0 },
      total: { type: Number, required: true, min: 0 },
      currency: { type: String, required: true, default: "USD" },
    },
    coupon: {
      code: String,
      discountType: { type: String, enum: ["percentage", "fixed"] },
      discountValue: Number,
    },
    payment: {
      provider: { type: String, enum: ["stripe"], default: "stripe" },
      paymentIntentId: { type: String },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded", "partially_refunded"],
        default: "pending",
      },
      method: { type: String },
      paidAt: { type: Date },
    },
    fulfillment: {
      status: {
        type: String,
        enum: ["pending", "processing", "shipped", "out_for_delivery", "delivered", "cancelled", "returned"],
        default: "pending",
      },
      carrier: { type: String },
      trackingNumber: { type: String },
      trackingUrl: { type: String },
      shippedAt: { type: Date },
      deliveredAt: { type: Date },
    },
    customOrderRef: { type: Schema.Types.ObjectId, ref: "CustomOrder" },
    customerNote: { type: String, trim: true, maxlength: 1000 },
    statusHistory: { type: [statusHistorySchema], default: [] },
    invoiceUrl: { type: String },
  },
  { timestamps: true }
);

orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ user: 1 });
orderSchema.index({ "payment.status": 1 });
orderSchema.index({ "fulfillment.status": 1 });
orderSchema.index({ createdAt: -1 });

export type OrderAttrs = InferSchemaType<typeof orderSchema>;
export const Order = model("Order", orderSchema);
