import { useQuery } from "@tanstack/react-query";
import { fetchCategoryData, CategoryApiResponse } from "@/lib/api";

/**
 * Fetches per-category page data (banner, products, etc.) from the backend.
 * Returns `undefined` data when the request fails so callers can fall back
 * to local mock data.
 *
 * Endpoint pattern: https://localhost:5000/api/<Slug>/Index (PascalCase).
 */
export function useCategoryData(slug: string) {
  return useQuery<CategoryApiResponse>({
    queryKey: ["category-data", slug],
    queryFn: ({ signal }) => fetchCategoryData(slug, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
