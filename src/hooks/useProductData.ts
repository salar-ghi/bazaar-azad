import { useQuery } from "@tanstack/react-query";
import { fetchProductById } from "@/lib/api";
import { mapApiProduct } from "@/lib/category-mappers";
import type { Product } from "@/types/product";

/**
 * Fetch a single product by id from the backend and normalize its images
 * (base64 -> data URI). Returns `undefined` while loading or on error so
 * callers can fall back to local mock data.
 */
export function useProductData(id: string | number | undefined) {
  return useQuery<Product>({
    queryKey: ["product", String(id)],
    enabled: id !== undefined && id !== "",
    queryFn: async ({ signal }) => {
      const raw = await fetchProductById(id!, signal);
      return mapApiProduct(raw);
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
