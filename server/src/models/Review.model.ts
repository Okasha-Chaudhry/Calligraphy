import { Schema, model, type InferSchemaType } from "mongoose";

const reviewImageSchema = new Schema(
  { url: { type: String, required: true }, publicId: { type: String, required: true } },
  { _id: false }
);

const reviewSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 150 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    images: { type: [reviewImageSchema], default: [] },
    isApproved: { type: Boolean, default: false },
    helpfulVotes: { type: Number, default: 0, min: 0 },
    adminReply: {
      text: String,
      repliedAt: Date,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, order: 1 }, { unique: true });
reviewSchema.index({ product: 1, isApproved: 1 });

export type ReviewAttrs = InferSchemaType<typeof reviewSchema>;
export const Review = model("Review", reviewSchema);
