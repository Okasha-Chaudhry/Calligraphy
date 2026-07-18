import { z } from "zod";
import { objectIdSchema } from "../../utils/objectId.js";
import { slugParamSchema } from "../../utils/slugParam.js";

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  image: z.object({ url: z.string().url(), publicId: z.string().min(1) }).optional(),
  parent: objectIdSchema.nullable().optional(),
  order: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
  seo: z
    .object({
      metaTitle: z.string().trim().max(160).optional(),
      metaDescription: z.string().trim().max(300).optional(),
    })
    .optional(),
});
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = createCategorySchema.partial();
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export { slugParamSchema as slugParamsSchema };
