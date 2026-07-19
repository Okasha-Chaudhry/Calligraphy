import { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
import bcrypt from "bcryptjs";
import { addressSchema, type AddressSubdocument } from "./shared/address.schema.js";

export type UserRole = "customer" | "admin" | "superadmin";

interface RefreshTokenRecord {
  tokenHash: string;
  userAgent: string;
  ip: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface UserAttrs {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  googleId?: string;
  avatar?: { url: string; publicId: string };
  role: UserRole;
  phone?: string;
  addresses: Types.DocumentArray<AddressSubdocument>;
  isEmailVerified: boolean;
  emailVerification?: { tokenHash: string; expiresAt: Date };
  passwordReset?: { tokenHash: string; expiresAt: Date };
  refreshTokens: RefreshTokenRecord[];
  preferences: {
    newsletterOptIn: boolean;
    theme: "light" | "dark" | "system";
    currency: string;
  };
  isActive: boolean;
  lastLoginAt?: Date;
}

export interface UserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

export type UserDocument = HydratedDocument<UserAttrs, UserMethods>;
type UserModel = Model<UserAttrs, Record<string, never>, UserMethods>;

const refreshTokenSchema = new Schema<RefreshTokenRecord>(
  {
    tokenHash: { type: String, required: true },
    userAgent: { type: String, default: "" },
    ip: { type: String, default: "" },
    createdAt: { type: Date, default: () => new Date() },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const userSchema = new Schema<UserAttrs, UserModel, UserMethods>(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    lastName: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    password: { type: String, select: false, minlength: 60 },
    googleId: { type: String },
    avatar: {
      url: { type: String },
      publicId: { type: String },
    },
    role: { type: String, enum: ["customer", "admin", "superadmin"], default: "customer" },
    phone: { type: String, trim: true, maxlength: 30 },
    addresses: { type: [addressSchema], default: [] },
    isEmailVerified: { type: Boolean, default: false },
    emailVerification: {
      tokenHash: { type: String, select: false },
      expiresAt: { type: Date, select: false },
    },
    passwordReset: {
      tokenHash: { type: String, select: false },
      expiresAt: { type: Date, select: false },
    },
    refreshTokens: { type: [refreshTokenSchema], default: [], select: false },
    preferences: {
      newsletterOptIn: { type: Boolean, default: false },
      theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
      currency: { type: String, default: "PKR" },
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });
userSchema.index({ role: 1 });

// Must run on "validate", not "save": schema validation (including the `minlength: 60`
// check meant for the bcrypt hash) runs before "save" hooks, so hashing here would be
// too late to satisfy it — a plaintext password would fail minlength validation first.
userSchema.pre("validate", async function preValidate(next) {
  if (!this.isModified("password") || !this.password) {
    next();
    return;
  }
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

export const User = model<UserAttrs, UserModel>("User", userSchema);
