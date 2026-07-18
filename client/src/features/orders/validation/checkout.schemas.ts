import { z } from "zod";

export const addressFormSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  phone: z.string().trim().min(1, "Phone is required").max(30),
  line1: z.string().trim().min(1, "Address is required").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State is required").max(100),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
  country: z
    .string()
    .trim()
    .length(2, "Use a 2-letter country code (e.g. US, PK)")
    .transform((v) => v.toUpperCase()),
});
export type AddressFormValues = z.infer<typeof addressFormSchema>;

export const checkoutFormSchema = z
  .object({
    shippingAddress: addressFormSchema,
    useDifferentBilling: z.boolean().default(false),
    billingAddress: addressFormSchema.partial().optional(),
    guestEmail: z.union([z.string().trim().toLowerCase().email("Must be a valid email address"), z.literal("")]).optional(),
    customerNote: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.useDifferentBilling) return;
    const result = addressFormSchema.safeParse(data.billingAddress ?? {});
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({ ...issue, path: ["billingAddress", ...issue.path] });
      }
    }
  });
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
