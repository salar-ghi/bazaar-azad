import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchAllProducts,
  searchProductsByCategory,
  type ApiProduct,
  type HomeApiResponse,
} from "@/lib/api";
import { mapApiProduct } from "@/lib/category-mappers";
import type { CategoryPageData } from "@/lib/services/categoryService";
import type { Product } from "@/types/product";

/**
 * Fetches all products from the backend and maps them into UI `Product`s.
 * Pass `enabled = false` to avoid overfetching the entire catalog on initial paint.
 */
export function useAllProducts(enabled = true) {
  return useQuery<Product[]>({
    queryKey: ["products-all"],
    enabled,
    queryFn: async ({ signal }) => {
      const res = await fetchAllProducts(signal);
      return (res ?? []).map((p: ApiProduct) => mapApiProduct(p));
    },
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/**
 * Collects unique products already present in the React Query cache
 * (from Home carousels, visited categories, or previous catalog loads)
 * with ZERO network requests.
 */
export function useCachedCatalogProducts(): Product[] {
  const queryClient = useQueryClient();

  return useMemo(() => {
    const byId = new Map<number, Product>();

    const allCached = queryClient.getQueryData<Product[]>(["products-all"]);
    if (allCached) {
      for (const p of allCached) byId.set(p.id, p);
    }

    const homeQueries = queryClient.getQueriesData<HomeApiResponse>({
      queryKey: ["home-data"],
    });
    for (const [, home] of homeQueries) {
      if (!home?.productCarousels) continue;
      for (const carousel of home.productCarousels) {
        for (const raw of carousel.products ?? []) {
          if (!byId.has(raw.id)) byId.set(raw.id, mapApiProduct(raw));
        }
      }
    }

    for (const prefix of [["category-products"], ["perfume-products"], ["coffee-products"], ["sports-products"]]) {
      const catQueries = queryClient.getQueriesData<CategoryPageData>({ queryKey: prefix });
      for (const [, data] of catQueries) {
        for (const p of data?.products ?? []) {
          if (!byId.has(p.id)) byId.set(p.id, p);
        }
      }
    }

    return Array.from(byId.values());
  }, [queryClient]);
}

/**
 * Fetches products in a given backend category id — used to build the
 * "محصولات مشابه" (similar products) carousel on the product details page.
 * `enabled` is false when the id is unknown so no request fires.
 */
export function useSimilarProducts(
  categoryId: number | undefined,
  excludeId?: number,
) {
  return useQuery<Product[]>({
    queryKey: ["products-by-category", categoryId, excludeId],
    enabled: typeof categoryId === "number" && categoryId > 0,
    queryFn: async ({ signal }) => {
      const res = await searchProductsByCategory(categoryId!, signal);
      return (res ?? [])
        .filter((p: ApiProduct) => p.id !== excludeId)
        .map((p: ApiProduct) => mapApiProduct(p));
    },
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
