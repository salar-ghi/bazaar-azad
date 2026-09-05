/**
 * Sports & health category service.
 *
 * Backend endpoints used (in order of preference):
 *   1. GET /api/Sports/Index                       — category page payload
 *   2. GET /api/products/search/category?categoryId — when a numeric id is known
 *   3. GET /api/products                            — catalog fallback, filtered locally
 */
import {
  fetchCategoryProducts,
  fetchProductsByCategoryId,
  filterProductsBySlug,
  type CategoryPageData,
} from "@/lib/services/categoryService";
import type { Product } from "@/types/product";

export type SportsSubCategory =
  | "fitness"
  | "running"
  | "yoga"
  | "cycling"
  | "outdoor"
  | "supplements";

/** All sports products. */
export function fetchSportsProducts(signal?: AbortSignal): Promise<CategoryPageData> {
  return fetchCategoryProducts("sports", signal);
}

/** Products of a sports sub-category. */
export async function fetchSportsSubCategory(
  sub: SportsSubCategory | string,
  signal?: AbortSignal,
): Promise<Product[]> {
  const { products } = await fetchSportsProducts(signal);
  const scoped = filterProductsBySlug(products, sub);
  return scoped.length ? scoped : products;
}

/** Sports products for a numeric backend category id. */
export function fetchSportsByCategoryId(
  categoryId: number,
  signal?: AbortSignal,
): Promise<Product[]> {
  return fetchProductsByCategoryId(categoryId, signal);
}
