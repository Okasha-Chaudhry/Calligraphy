import { apiClient } from "@/lib/api/client";

export interface ProductReview {
  _id: string;
  rating: number;
  title?: string;
  comment: string;
  user: { firstName: string; lastName: string } | null;
  createdAt: string;
}

export async function fetchProductReviews(
  slug: string,
  page = 1,
  limit = 10
): Promise<{ items: ProductReview[]; total: number }> {
  const { data } = await apiClient.get(`/products/${slug}/reviews`, { params: { page, limit } });
  return { items: data.data.reviews, total: data.meta.total };
}
