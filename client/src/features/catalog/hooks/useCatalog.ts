import { useQuery } from "@tanstack/react-query";
import {
  fetchCategories,
  fetchCollections,
  fetchFeaturedProducts,
  fetchProductBySlug,
  fetchProducts,
  fetchRelatedProducts,
  type ListProductsParams,
} from "../api/catalog.api";

export function useProducts(params: ListProductsParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => fetchProducts(params),
    placeholderData: (previous) => previous,
  });
}

export function useFeaturedProducts(limit = 8) {
  return useQuery({
    queryKey: ["products", "featured", limit],
    queryFn: () => fetchFeaturedProducts(limit),
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug as string),
    enabled: Boolean(slug),
  });
}

export function useRelatedProducts(slug: string | undefined, limit = 8) {
  return useQuery({
    queryKey: ["product", slug, "related", limit],
    queryFn: () => fetchRelatedProducts(slug as string, limit),
    enabled: Boolean(slug),
  });
}

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
}

export function useCollections() {
  return useQuery({ queryKey: ["collections"], queryFn: fetchCollections });
}
