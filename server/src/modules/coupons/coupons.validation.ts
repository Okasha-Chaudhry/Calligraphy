import { z } from "zod";
import { objectIdSchema } from "../../utils/objectId.js";
import { cartItemSchema } from "../cart/cart.validation.js";

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1, "Coupon code is required"),
  items: z.array(cartItemSchema).min(1, "Cart is empty"),
});
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;

export const createCouponSchema = z.object({
  code: z.string().trim().min(1).max(40),
  description: z.string().trim().max(500).optional(),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.coerce.number().min(0),
  minOrderValue: z.coerce.number().int().min(0).optional(),
  maxDiscountAmount: z.coerce.number().int().min(0).optional(),
  appliesTo: z
    .object({
      categories: z.array(objectIdSchema).optional().default([]),
      products: z.array(objectIdSchema).optional().default([]),
      collections: z.array(objectIdSchema).optional().default([]),
    })
    .optional()
    .default({ categories: [], products: [], collections: [] }),
  usageLimit: z.coerce.number().int().min(0).optional(),
  usageLimitPerUser: z.coerce.number().int().min(0).optional(),
  startsAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});
export type CreateCouponInput = z.infer<typeof createCouponSchema>;

export const updateCouponSchema = createCouponSchema.partial();
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;

export const listCouponsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListCouponsQuery = z.infer<typeof listCouponsQuerySchema>;
