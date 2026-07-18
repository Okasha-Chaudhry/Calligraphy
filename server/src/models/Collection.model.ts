import { Schema, model, type InferSchemaType } from "mongoose";

const collectionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true },
    coverImage: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    seo: {
      metaTitle: String,
      metaDescription: String,
    },
  },
  { timestamps: true }
);

collectionSchema.index({ slug: 1 }, { unique: true });
collectionSchema.index({ isFeatured: 1, isActive: 1 });

export type CollectionAttrs = InferSchemaType<typeof collectionSchema>;
export const Collection = model("Collection", collectionSchema);
