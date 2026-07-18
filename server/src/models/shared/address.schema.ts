import { Schema, type Types } from "mongoose";

/**
 * Embedded subdocument only — never registered as its own model. Used by
 * User.addresses[] (saved addresses) and copied into Order.shippingAddress /
 * Order.billingAddress as an immutable snapshot at checkout time.
 * See docs/DATABASE_SCHEMA.md.
 */
export interface AddressSubdocument {
  _id?: Types.ObjectId;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export const addressSchema = new Schema<AddressSubdocument>(
  {
    label: { type: String, trim: true, maxlength: 40 },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    line1: { type: String, required: true, trim: true, maxlength: 200 },
    line2: { type: String, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    postalCode: { type: String, required: true, trim: true, maxlength: 20 },
    country: { type: String, required: true, trim: true, minlength: 2, maxlength: 2 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);
