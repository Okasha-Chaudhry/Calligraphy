import { apiClient } from "@/lib/api/client";
import type { Category, Collection, Product } from "../types";

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export interface ListProductsParams {
  page?: number;
  limit?: number;
  sort?: string;
  q?: string;
  category?: string;
  collection?: string;
  tag?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export async function fetchProducts(params: ListProductsParams = {}): Promise<Paginated<Product>> {
  const { data } = await apiClient.get("/products", { params });
  return { items: data.data.products, page: data.meta.page, limit: data.meta.limit, total: data.meta.total };
}

export async function searchProducts(params: ListProductsParams & { q: string }): Promise<Paginated<Product>> {
  const { data } = await apiClient.get("/products/search", { params });
  return { items: data.data.products, page: data.meta.page, limit: data.meta.limit, total: data.meta.total };
}

export async function fetchFeaturedProducts(limit = 8): Promise<Product[]> {
  const { data } = await apiClient.get("/products/featured", { params: { limit } });
  return data.data.products;
}

export async function fetchProductBySlug(slug: string): Promise<Product> {
  const { data } = await apiClient.get(`/products/${slug}`);
  return data.data.product;
}

export async function fetchRelatedProducts(slug: string, limit = 8): Promise<Product[]> {
  const { data } = await apiClient.get(`/products/${slug}/related`, { params: { limit } });
  return data.data.products;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get("/categories");
  return data.data.categories;
}

export async function fetchCollections(): Promise<Collection[]> {
  const { data } = await apiClient.get("/collections");
  return data.data.collections;
}
