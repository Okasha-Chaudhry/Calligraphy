import { z } from "zod";
import { cartItemSchema } from "../cart/cart.validation.js";
import { addressSchema } from "../users/users.validation.js";

export const createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Order must contain at least one item"),
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  couponCode: z.string().trim().optional(),
  guestEmail: z.string().trim().toLowerCase().email("Must be a valid email address").optional(),
  customerNote: z.string().trim().max(1000).optional(),
  // Stub until the Payments/Stripe module exists — a payment intent created there will
  // be threaded through here instead of accepted at face value.
  paymentIntentId: z.string().optional(),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const orderNumberParamsSchema = z.object({ orderNumber: z.string().trim().min(1) });

export const trackOrderQuerySchema = z.object({
  email: z.string().trim().toLowerCase().email("Must be a valid email address"),
});

export const optionalEmailQuerySchema = z.object({
  email: z.string().trim().toLowerCase().email("Must be a valid email address").optional(),
});

export const listMyOrdersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListMyOrdersQuery = z.infer<typeof listMyOrdersQuerySchema>;

export const listAdminOrdersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded", "partially_refunded"]).optional(),
  fulfillmentStatus: z
    .enum(["pending", "processing", "shipped", "out_for_delivery", "delivered", "cancelled", "returned"])
    .optional(),
});
export type ListAdminOrdersQuery = z.infer<typeof listAdminOrdersQuerySchema>;

export const updateFulfillmentSchema = z.object({
  status: z.enum(["pending", "processing", "shipped", "out_for_delivery", "delivered", "cancelled", "returned"]),
  carrier: z.string().trim().optional(),
  trackingNumber: z.string().trim().optional(),
  trackingUrl: z.string().url().optional(),
  note: z.string().trim().max(500).optional(),
});
export type UpdateFulfillmentInput = z.infer<typeof updateFulfillmentSchema>;

export const updatePaymentSchema = z.object({
  status: z.enum(["pending", "paid", "failed", "refunded", "partially_refunded"]),
  method: z.string().trim().optional(),
  note: z.string().trim().max(500).optional(),
});
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;
