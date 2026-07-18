import { apiClient } from "@/lib/api/client";

export interface CartItemRequest {
  productId: string;
  quantity: number;
  selectedOptions?: Record<string, string>;
}

export interface ValidatedCartItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  sku: string;
  selectedOptions: Record<string, string>;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  availableStock: number | null;
  inStock: boolean;
  isActive: boolean;
}

export interface ValidatedCart {
  items: ValidatedCartItem[];
  subtotal: number;
  isValid: boolean;
}

export async function validateCart(items: CartItemRequest[]): Promise<ValidatedCart> {
  const { data } = await apiClient.post("/cart/validate", { items });
  return data.data;
}
