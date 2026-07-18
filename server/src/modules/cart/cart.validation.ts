import { z } from "zod";
import { objectIdSchema } from "../../utils/objectId.js";

export const cartItemSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().positive().max(999),
  selectedOptions: z.record(z.string()).optional().default({}),
});
export type CartItemInput = z.infer<typeof cartItemSchema>;

export const validateCartSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Cart is empty"),
});
export type ValidateCartInput = z.infer<typeof validateCartSchema>;
