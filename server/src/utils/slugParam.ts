import { z } from "zod";

export const slugParamSchema = z.object({ slug: z.string().trim().min(1, "Invalid slug") });
