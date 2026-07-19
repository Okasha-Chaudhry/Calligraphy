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
