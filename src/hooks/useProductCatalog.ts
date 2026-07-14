import { useQuery } from "@tanstack/react-query";
import {
  fetchAllProducts,
  searchProductsByCategory,
  type ApiProduct,
} from "@/lib/api";
import { mapApiProduct } from "@/lib/category-mappers";
import type { Product } from "@/types/product";

/**
 * Fetches all products from the backend and maps them into UI `Product`s.
 * Used to power recommendations and "recently viewed" carousels with
 * real data instead of local mock data.
 */
export function useAllProducts() {
  return useQuery<Product[]>({
    queryKey: ["products-all"],
    queryFn: async ({ signal }) => {
      const res = await fetchAllProducts(signal);
      return (res ?? []).map((p: ApiProduct) => mapApiProduct(p));
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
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
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
