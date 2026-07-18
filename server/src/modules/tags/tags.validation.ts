import { z } from "zod";

export const createTagSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  slug: z.string().trim().min(1).max(80).optional(),
});
export type CreateTagInput = z.infer<typeof createTagSchema>;
