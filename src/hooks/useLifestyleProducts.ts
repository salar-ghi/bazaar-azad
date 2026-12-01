import { useQuery } from "@tanstack/react-query";
import {
  fetchPerfumeProducts,
  fetchPerfumeSubCategory,
} from "@/lib/services/perfumeService";
import {
  fetchSportsProducts,
  fetchSportsSubCategory,
} from "@/lib/services/sportsService";
import type { CategoryPageData } from "@/lib/services/categoryService";
import type { Product } from "@/types/product";

/** Backend-driven perfume products (falls back to the catalog internally). */
export function usePerfumeProducts() {
  return useQuery<CategoryPageData>({
    queryKey: ["perfume-products"],
    queryFn: ({ signal }) => fetchPerfumeProducts(signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/** Backend-driven perfume sub-category products. */
export function usePerfumeSubCategory(sub?: string) {
  return useQuery<Product[]>({
    queryKey: ["perfume-subcategory", sub],
    enabled: Boolean(sub),
    queryFn: ({ signal }) => fetchPerfumeSubCategory(sub!, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/** Backend-driven sports products. */
export function useSportsProducts() {
  return useQuery<CategoryPageData>({
    queryKey: ["sports-products"],
    queryFn: ({ signal }) => fetchSportsProducts(signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/** Backend-driven sports sub-category products. */
export function useSportsSubCategory(sub?: string) {
  return useQuery<Product[]>({
    queryKey: ["sports-subcategory", sub],
    enabled: Boolean(sub),
    queryFn: ({ signal }) => fetchSportsSubCategory(sub!, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
