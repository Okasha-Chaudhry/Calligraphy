export interface PublicUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "customer" | "admin" | "superadmin";
  avatar?: { url: string; publicId: string };
  phone?: string;
  isEmailVerified: boolean;
  preferences: {
    newsletterOptIn: boolean;
    theme: "light" | "dark" | "system";
    currency: string;
  };
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}
