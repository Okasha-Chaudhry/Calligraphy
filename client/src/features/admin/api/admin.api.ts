import { apiClient } from "@/lib/api/client";
import type { Product, ProductImage } from "@/features/catalog/types";

export interface CreateProductInput {
  name: string;
  sku: string;
  shortDescription: string;
  description: string;
  category: string;
  productType: "original" | "made_to_order" | "print";
  price: number;
  currency: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  images: ProductImage[];
}

export async function uploadProductImage(file: File): Promise<ProductImage> {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await apiClient.post("/uploads/products", formData);
  return data.data.image;
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const { data } = await apiClient.post("/products", input);
  return data.data.product;
}

export async function updateProduct(id: string, input: Partial<CreateProductInput>): Promise<Product> {
  const { data } = await apiClient.patch(`/products/${id}`, input);
  return data.data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await apiClient.delete(`/products/${id}`);
}

export interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderValue?: number;
  usageLimit?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

export interface CreateCouponInput {
  code: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderValue?: number;
  expiresAt?: string;
  isActive: boolean;
}

export async function fetchCoupons(): Promise<Coupon[]> {
  const { data } = await apiClient.get("/admin/coupons", { params: { limit: 100 } });
  return data.data.coupons;
}

export async function createCoupon(input: CreateCouponInput): Promise<Coupon> {
  const { data } = await apiClient.post("/admin/coupons", input);
  return data.data.coupon;
}

export async function updateCoupon(id: string, input: Partial<CreateCouponInput>): Promise<Coupon> {
  const { data } = await apiClient.patch(`/admin/coupons/${id}`, input);
  return data.data.coupon;
}

export async function deleteCoupon(id: string): Promise<void> {
  await apiClient.delete(`/admin/coupons/${id}`);
}
