import { z } from "zod";
import { passwordSchema } from "../auth/auth.validation.js";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80).optional(),
  lastName: z.string().trim().min(1, "Last name is required").max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  preferences: z
    .object({
      newsletterOptIn: z.boolean().optional(),
      theme: z.enum(["light", "dark", "system"]).optional(),
      currency: z.string().trim().length(3).optional(),
    })
    .optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const deleteAccountSchema = z.object({
  password: z.string().min(1).optional(),
});
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  phone: z.string().trim().min(1, "Phone is required").max(30),
  line1: z.string().trim().min(1, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State is required").max(100),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
  country: z
    .string()
    .trim()
    .length(2, "Country must be a 2-letter ISO 3166-1 code")
    .transform((v) => v.toUpperCase()),
  isDefault: z.boolean().optional().default(false),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const updateAddressSchema = addressSchema.partial();
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;

export const addressParamsSchema = z.object({ id: objectIdSchema });
export const notificationParamsSchema = z.object({ id: objectIdSchema });

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;
