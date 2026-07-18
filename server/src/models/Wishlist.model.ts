import { Schema, model, type InferSchemaType } from "mongoose";

const wishlistItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    addedAt: { type: Date, default: () => new Date() },
    notifyOnRestock: { type: Boolean, default: false },
  },
  { _id: false }
);

const wishlistSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true }
);

wishlistSchema.index({ user: 1 }, { unique: true });

export type WishlistAttrs = InferSchemaType<typeof wishlistSchema>;
export const Wishlist = model("Wishlist", wishlistSchema);
