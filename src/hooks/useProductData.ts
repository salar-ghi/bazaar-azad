import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { fetchFullProduct, type FullProductData } from "@/lib/services/productService";
import type { HomeApiResponse } from "@/lib/api";
import { mapApiProduct } from "@/lib/category-mappers";
import type { CategoryPageData } from "@/lib/services/categoryService";
import type { Product } from "@/types/product";

/**
 * Looks up a summary Product from any already-populated React Query cache entry
 * (home carousels, category listings, all-products) so clicking a card renders
 * the ProductDetails page immediately while full specs/reviews load in the background.
 */
function findCachedProduct(
  queryClient: QueryClient,
  numericId: number,
): Product | undefined {
  if (!Number.isFinite(numericId)) return undefined;

  const homeQueries = queryClient.getQueriesData<HomeApiResponse>({
    queryKey: ["home-data"],
  });
  for (const [, home] of homeQueries) {
    if (!home?.productCarousels) continue;
    for (const carousel of home.productCarousels) {
      const hit = carousel.products?.find((p) => p.id === numericId);
      if (hit) return mapApiProduct(hit);
    }
  }

  for (const prefix of [["category-products"], ["perfume-products"], ["coffee-products"], ["sports-products"]]) {
    const catQueries = queryClient.getQueriesData<CategoryPageData>({ queryKey: prefix });
    for (const [, data] of catQueries) {
      const hit = data?.products?.find((p) => p.id === numericId);
      if (hit) return hit;
    }
  }

  for (const prefix of [["products-all"], ["products-by-category"], ["subcategory-products"]]) {
    const listQueries = queryClient.getQueriesData<Product[]>({ queryKey: prefix });
    for (const [, list] of listQueries) {
      const hit = list?.find((p) => p.id === numericId);
      if (hit) return hit;
    }
  }

  return undefined;
}

/**
 * Loads a product with full details from the backend.
 * Seeds `placeholderData` from already-cached home/category listings for instant paint.
 */
export function useProductData(id: string | number | undefined) {
  const queryClient = useQueryClient();
  const numericId = Number(id);

  return useQuery<FullProductData>({
    queryKey: ["product-full", String(id)],
    enabled: id !== undefined && id !== "",
    queryFn: ({ signal }) => fetchFullProduct(id!, signal),
    placeholderData: () => {
      const cached = findCachedProduct(queryClient, numericId);
      if (!cached) return undefined;
      return {
        product: cached,
        images: [],
        attributes: [],
        reviews: [],
        stock:
          typeof cached.stockQuantity === "number"
            ? { id: 0, productId: cached.id, quantity: cached.stockQuantity }
            : null,
        dimensions: null,
        variants: [],
        unitPrices: [],
      };
    },
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
