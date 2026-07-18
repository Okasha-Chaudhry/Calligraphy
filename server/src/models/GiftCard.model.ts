import { Schema, model, type InferSchemaType } from "mongoose";

const redemptionSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    amount: { type: Number, required: true, min: 0 },
    redeemedAt: { type: Date, default: () => new Date() },
  },
  { _id: false }
);

const giftCardSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    initialBalance: { type: Number, required: true, min: 0 },
    currentBalance: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "USD" },
    purchasedBy: { type: Schema.Types.ObjectId, ref: "User" },
    recipientEmail: { type: String, required: true, trim: true, lowercase: true },
    recipientName: { type: String, trim: true },
    senderMessage: { type: String, trim: true, maxlength: 500 },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date },
    redemptions: { type: [redemptionSchema], default: [] },
  },
  { timestamps: true }
);

giftCardSchema.index({ code: 1 }, { unique: true });

export type GiftCardAttrs = InferSchemaType<typeof giftCardSchema>;
export const GiftCard = model("GiftCard", giftCardSchema);
