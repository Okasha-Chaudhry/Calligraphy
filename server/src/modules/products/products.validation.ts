import { z } from "zod";
import { objectIdSchema } from "../../utils/objectId.js";

const productImageSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1),
  alt: z.string().trim().optional().default(""),
  width: z.coerce.number().int().positive(),
  height: z.coerce.number().int().positive(),
});

const optionValueSchema = z.object({
  label: z.string().trim().min(1),
  priceModifier: z.coerce.number().default(0),
});

const optionGroupSchema = z.object({
  name: z.string().trim().min(1),
  values: z.array(optionValueSchema).default([]),
});

const variantSchema = z.object({
  sku: z.string().trim().min(1),
  optionValues: z.record(z.string()),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0).default(0),
  images: z.array(z.string()).default([]),
});

const dimensionsSchema = z.object({
  width: z.coerce.number().positive().optional(),
  height: z.coerce.number().positive().optional(),
  depth: z.coerce.number().positive().optional(),
  unit: z.enum(["cm", "in"]).optional(),
});

const weightSchema = z.object({
  value: z.coerce.number().positive().optional(),
  unit: z.enum(["g", "kg", "lb"]).optional(),
});

const seoSchema = z.object({
  metaTitle: z.string().trim().max(160).optional(),
  metaDescription: z.string().trim().max(300).optional(),
  ogImage: z.string().url().optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  slug: z.string().trim().min(1).max(220).optional(),
  sku: z.string().trim().min(1, "SKU is required"),
  shortDescription: z.string().trim().min(1, "Short description is required").max(300),
  description: z.string().trim().min(1, "Description is required"),
  images: z.array(productImageSchema).optional().default([]),
  category: objectIdSchema,
  collections: z.array(objectIdSchema).optional().default([]),
  tags: z.array(objectIdSchema).optional().default([]),
  productType: z.enum(["original", "made_to_order", "print"]),
  price: z.coerce.number().int().min(0, "Price must be in cents (integer)"),
  compareAtPrice: z.coerce.number().int().min(0).optional(),
  currency: z.string().trim().length(3).optional().default("PKR"),
  trackInventory: z.boolean().optional().default(true),
  stock: z.coerce.number().int().min(0).optional().default(0),
  optionGroups: z.array(optionGroupSchema).optional().default([]),
  variants: z.array(variantSchema).optional().default([]),
  isCustomizable: z.boolean().optional().default(false),
  dimensions: dimensionsSchema.optional(),
  weight: weightSchema.optional(),
  artistNotes: z.string().trim().optional(),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(false),
  seo: seoSchema.optional(),
});
export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = createProductSchema.partial();
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

const SORT_WHITELIST = ["price", "-price", "createdAt", "-createdAt", "name", "-name", "ratingsAverage", "-ratingsAverage"] as const;

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sort: z.enum(SORT_WHITELIST).optional(),
  q: z.string().trim().optional(),
  category: z.string().trim().optional(),
  collection: z.string().trim().optional(),
  tag: z.string().trim().optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  // `z.coerce.boolean()` would turn the string "false" into `true` (JS `Boolean("false")`
  // is truthy) — query strings need an explicit true/false mapping instead.
  inStock: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

export const searchProductsQuerySchema = listProductsQuerySchema.extend({
  q: z.string().trim().min(1, "q is required"),
});

export const featuredProductsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(24).default(8),
});

export const relatedProductsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(24).default(8),
});

export const productReviewsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});
