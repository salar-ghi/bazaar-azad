import { useQuery } from "@tanstack/react-query";
import {
  fetchCoffeeProducts,
  fetchCoffeeSubCategory,
} from "@/lib/services/coffeeService";
import type { CategoryPageData } from "@/lib/services/categoryService";
import type { Product } from "@/types/product";

/** Backend-driven coffee products (falls back to the catalog internally). */
export function useCoffeeProducts() {
  return useQuery<CategoryPageData>({
    queryKey: ["coffee-products"],
    queryFn: ({ signal }) => fetchCoffeeProducts(signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/** Backend-driven coffee sub-category products. */
export function useCoffeeSubCategory(sub?: string) {
  return useQuery<Product[]>({
    queryKey: ["coffee-subcategory", sub],
    enabled: Boolean(sub),
    queryFn: ({ signal }) => fetchCoffeeSubCategory(sub!, signal),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
