import { z } from "zod";
import { objectIdSchema } from "../../utils/objectId.js";

export const createIntentSchema = z.object({
  orderId: objectIdSchema,
});

export type CreateIntentInput = z.infer<typeof createIntentSchema>;
