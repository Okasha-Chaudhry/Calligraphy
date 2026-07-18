import { apiClient } from "@/lib/api/client";
import type { CartItemRequest } from "@/features/cart/api/cart.api";

export interface AddressInput {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CreateOrderInput {
  items: CartItemRequest[];
  shippingAddress: AddressInput;
  billingAddress: AddressInput;
  couponCode?: string;
  guestEmail?: string;
  customerNote?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  sku: string;
  selectedOptions: Record<string, string>;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | null;
  guestEmail?: string;
  items: OrderItem[];
  shippingAddress: AddressInput & { _id?: string };
  billingAddress: AddressInput & { _id?: string };
  pricing: { subtotal: number; discount: number; shippingFee: number; tax: number; total: number; currency: string };
  coupon?: { code: string; discountType: string; discountValue: number };
  payment: { provider: string; status: string; paidAt?: string };
  fulfillment: { status: string };
  createdAt: string;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const { data } = await apiClient.post("/orders", input);
  return data.data.order;
}
