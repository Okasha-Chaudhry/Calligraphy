import type { UseFormRegister } from "react-hook-form";
import { FloatingInput } from "@/components/ui/floating-input";
import type { CheckoutFormValues } from "../validation/checkout.schemas";

interface AddressFieldErrors {
  fullName?: { message?: string };
  phone?: { message?: string };
  line1?: { message?: string };
  line2?: { message?: string };
  city?: { message?: string };
  state?: { message?: string };
  postalCode?: { message?: string };
  country?: { message?: string };
}

export function AddressFields({
  register,
  errors,
  prefix,
}: {
  register: UseFormRegister<CheckoutFormValues>;
  errors?: AddressFieldErrors;
  prefix: "shippingAddress" | "billingAddress";
}) {
  return (
    <div className="space-y-6">
      <FloatingInput label="Full name" error={errors?.fullName?.message} {...register(`${prefix}.fullName`)} />
      <FloatingInput label="Phone" error={errors?.phone?.message} {...register(`${prefix}.phone`)} />
      <FloatingInput label="Address line 1" error={errors?.line1?.message} {...register(`${prefix}.line1`)} />
      <FloatingInput label="Address line 2 (optional)" error={errors?.line2?.message} {...register(`${prefix}.line2`)} />
      <div className="grid grid-cols-2 gap-4">
        <FloatingInput label="City" error={errors?.city?.message} {...register(`${prefix}.city`)} />
        <FloatingInput label="State/Province" error={errors?.state?.message} {...register(`${prefix}.state`)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FloatingInput label="Postal code" error={errors?.postalCode?.message} {...register(`${prefix}.postalCode`)} />
        <FloatingInput label="Country (2-letter)" error={errors?.country?.message} {...register(`${prefix}.country`)} />
      </div>
    </div>
  );
}
