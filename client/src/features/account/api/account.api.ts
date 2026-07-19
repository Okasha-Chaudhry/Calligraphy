import { apiClient } from "@/lib/api/client";
import type { PublicUser } from "@/features/auth/types";
import type { AddressInput, Order } from "@/features/orders/api/orders.api";

export interface Address extends AddressInput {
  _id: string;
  isDefault: boolean;
}

export async function updateProfile(input: {
  firstName?: string;
  lastName?: string;
  phone?: string;
}): Promise<PublicUser> {
  const { data } = await apiClient.patch("/users/me", input);
  return data.data.user;
}

export async function changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
  await apiClient.patch("/users/me/password", input);
}

export async function fetchAddresses(): Promise<Address[]> {
  const { data } = await apiClient.get("/users/me/addresses");
  return data.data.addresses;
}

export async function createAddress(input: AddressInput): Promise<Address> {
  const { data } = await apiClient.post("/users/me/addresses", input);
  return data.data.address;
}

export async function updateAddress(id: string, input: Partial<AddressInput>): Promise<Address> {
  const { data } = await apiClient.patch(`/users/me/addresses/${id}`, input);
  return data.data.address;
}

export async function deleteAddress(id: string): Promise<void> {
  await apiClient.delete(`/users/me/addresses/${id}`);
}

export async function fetchMyOrders(page = 1, limit = 20): Promise<{ items: Order[]; total: number }> {
  const { data } = await apiClient.get("/orders", { params: { page, limit } });
  return { items: data.data.orders, total: data.meta.total };
}

export async function fetchOrderByNumber(orderNumber: string): Promise<Order> {
  const { data } = await apiClient.get(`/orders/${orderNumber}`);
  return data.data.order;
}

export async function trackOrder(orderNumber: string, email: string): Promise<Order> {
  const { data } = await apiClient.get(`/orders/track/${orderNumber}`, { params: { email } });
  return data.data.order;
}
