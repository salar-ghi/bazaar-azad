import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchCategoryProducts,
  fetchCategoryProductsPage,
  fetchSubCategoryProducts,
  fetchProductsByCategoryId,
  type CategoryPageData,
  type CategoryProductsPageResult,
} from "@/lib/services/categoryService";
import type { ProductQueryParams } from "@/lib/api";
import type { Product } from "@/types/product";

/**
 * Backend-driven products for a category page (electronics, digital, …).
 * Falls back internally to the full catalog when the category endpoint
 * is unavailable, so callers just get a product list.
 */
export function useCategoryProducts(slug: string, enabled = true) {
  return useQuery<CategoryPageData>({
    queryKey: ["category-products", slug],
    enabled: enabled && slug.trim() !== "",
    queryFn: ({ signal }) => fetchCategoryProducts(slug, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/**
 * Server-side paginated & PricingStrategy-sorted category products
 * (`GET /api/Product/products?categorySlug=...&page=1&pageSize=24&sort=price_asc|price_desc`).
 */
export function useCategoryProductsPage(params: ProductQueryParams, enabled = true) {
  return useQuery<CategoryProductsPageResult>({
    queryKey: [
      "category-products-page",
      params.categorySlug ?? "",
      params.categoryId ?? 0,
      params.page ?? 1,
      params.pageSize ?? 24,
      params.sort ?? "",
    ],
    enabled,
    queryFn: ({ signal }) => fetchCategoryProductsPage(params, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}

/** Products of a sub-category (e.g. `mobile`/`laptop` under `electronics`). */
export function useSubCategoryProducts(parentSlug: string, subSlug: string) {
  return useQuery<Product[]>({
    queryKey: ["subcategory-products", parentSlug, subSlug],
    queryFn: ({ signal }) => fetchSubCategoryProducts(parentSlug, subSlug, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/** Products for a numeric backend category id. */
export function useProductsByCategoryId(categoryId?: number) {
  return useQuery<Product[]>({
    queryKey: ["products-category-id", categoryId],
    enabled: typeof categoryId === "number" && categoryId > 0,
    queryFn: ({ signal }) => fetchProductsByCategoryId(categoryId!, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
