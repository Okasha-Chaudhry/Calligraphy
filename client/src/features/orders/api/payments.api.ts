import { apiClient } from "@/lib/api/client";

export async function createPaymentIntent(orderId: string): Promise<{ clientSecret: string }> {
  const { data } = await apiClient.post("/payments/create-intent", { orderId });
  return data.data;
}
