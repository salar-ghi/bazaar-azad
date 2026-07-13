import { useQuery } from "@tanstack/react-query";
import { fetchFullProduct, type FullProductData } from "@/lib/services/productService";

/**
 * Loads a product with EVERYTHING from the backend in parallel:
 * base product + images, attributes, dimensions, reviews, stock,
 * variants, unit prices. Returns `undefined` while loading / on error
 * so callers can fall back to local mock data.
 */
export function useProductData(id: string | number | undefined) {
  return useQuery<FullProductData>({
    queryKey: ["product-full", String(id)],
    enabled: id !== undefined && id !== "",
    queryFn: ({ signal }) => fetchFullProduct(id!, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
