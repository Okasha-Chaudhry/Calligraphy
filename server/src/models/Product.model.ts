import { Schema, model, type InferSchemaType } from "mongoose";

const productImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, default: "" },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false }
);

const optionValueSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    priceModifier: { type: Number, required: true, default: 0 },
  },
  { _id: false }
);

const optionGroupSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    values: { type: [optionValueSchema], default: [] },
  },
  { _id: false }
);

const variantSchema = new Schema(
  {
    sku: { type: String, required: true, trim: true },
    optionValues: { type: Map, of: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: { type: [String], default: [] },
  },
  { _id: false }
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, required: true },
    images: { type: [productImageSchema], default: [] },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    collections: { type: [Schema.Types.ObjectId], ref: "Collection", default: [] },
    tags: { type: [Schema.Types.ObjectId], ref: "Tag", default: [] },
    productType: {
      type: String,
      enum: ["original", "made_to_order", "print"],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    currency: { type: String, default: "PKR" },
    trackInventory: { type: Boolean, default: true },
    stock: { type: Number, default: 0, min: 0 },
    optionGroups: { type: [optionGroupSchema], default: [] },
    variants: { type: [variantSchema], default: [] },
    isCustomizable: { type: Boolean, default: false },
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
      unit: { type: String, enum: ["cm", "in"] },
    },
    weight: {
      value: Number,
      unit: { type: String, enum: ["g", "kg", "lb"] },
    },
    artistNotes: { type: String },
    ratingsAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0, min: 0 },
    viewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: false },
    seo: {
      metaTitle: String,
      metaDescription: String,
      ogImage: String,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ name: "text", shortDescription: "text", description: "text" });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ isFeatured: 1, isActive: 1 });
productSchema.index({ collections: 1 });

export type ProductAttrs = InferSchemaType<typeof productSchema>;
export const Product = model("Product", productSchema);
