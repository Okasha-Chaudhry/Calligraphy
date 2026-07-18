import { z } from "zod";

export const createCollectionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  coverImage: z.object({ url: z.string().url(), publicId: z.string().min(1) }),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  order: z.coerce.number().int().optional(),
  seo: z
    .object({
      metaTitle: z.string().trim().max(160).optional(),
      metaDescription: z.string().trim().max(300).optional(),
    })
    .optional(),
});
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;

export const updateCollectionSchema = createCollectionSchema.partial();
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;

export const collectionProductsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type CollectionProductsQuery = z.infer<typeof collectionProductsQuerySchema>;
