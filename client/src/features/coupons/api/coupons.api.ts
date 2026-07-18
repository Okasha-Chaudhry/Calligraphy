import { apiClient } from "@/lib/api/client";
import type { CartItemRequest } from "@/features/cart/api/cart.api";

export interface CouponApplication {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  subtotal: number;
  discount: number;
  total: number;
}

export async function validateCoupon(code: string, items: CartItemRequest[]): Promise<CouponApplication> {
  const { data } = await apiClient.post("/coupons/validate", { code, items });
  return data.data;
}
