import { useQuery } from "@tanstack/react-query";
import {
  fetchCategoryProducts,
  fetchSubCategoryProducts,
  fetchProductsByCategoryId,
  type CategoryPageData,
} from "@/lib/services/categoryService";
import type { Product } from "@/types/product";

/**
 * Backend-driven products for a category page (electronics, digital, …).
 * Falls back internally to the full catalog when the category endpoint
 * is unavailable, so callers just get a product list.
 */
export function useCategoryProducts(slug: string) {
  return useQuery<CategoryPageData>({
    queryKey: ["category-products", slug],
    queryFn: ({ signal }) => fetchCategoryProducts(slug, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/** Products of a sub-category (e.g. `mobile`/`laptop` under `electronics`). */
export function useSubCategoryProducts(parentSlug: string, subSlug: string) {
  return useQuery<Product[]>({
    queryKey: ["subcategory-products", parentSlug, subSlug],
    queryFn: ({ signal }) => fetchSubCategoryProducts(parentSlug, subSlug, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/** Products for a numeric backend category id. */
export function useProductsByCategoryId(categoryId?: number) {
  return useQuery<Product[]>({
    queryKey: ["products-category-id", categoryId],
    enabled: typeof categoryId === "number" && categoryId > 0,
    queryFn: ({ signal }) => fetchProductsByCategoryId(categoryId!, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
