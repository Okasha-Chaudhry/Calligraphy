import { Schema, model, type InferSchemaType } from "mongoose";

const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, trim: true },
    discountType: { type: String, enum: ["percentage", "fixed"], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, min: 0 },
    maxDiscountAmount: { type: Number, min: 0 },
    appliesTo: {
      categories: { type: [Schema.Types.ObjectId], ref: "Category", default: [] },
      products: { type: [Schema.Types.ObjectId], ref: "Product", default: [] },
      collections: { type: [Schema.Types.ObjectId], ref: "Collection", default: [] },
    },
    usageLimit: { type: Number, min: 0 },
    usageLimitPerUser: { type: Number, min: 0 },
    usedCount: { type: Number, default: 0, min: 0 },
    startsAt: { type: Date },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.index({ code: 1 }, { unique: true });

export type CouponAttrs = InferSchemaType<typeof couponSchema>;
export const Coupon = model("Coupon", couponSchema);
