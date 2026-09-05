/**
 * Perfume category service.
 *
 * Backend endpoints used (in order of preference):
 *   1. GET /api/Perfume/Index                      — category page payload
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

export type PerfumeSubCategory =
  | "women_perfume"
  | "men_perfume"
  | "unisex_perfume"
  | "eau_de_parfum"
  | "eau_de_toilette";

/** All perfume products (banner/carousel payload included when available). */
export function fetchPerfumeProducts(signal?: AbortSignal): Promise<CategoryPageData> {
  return fetchCategoryProducts("perfume", signal);
}

/** Products of a perfume sub-category (gender / concentration). */
export async function fetchPerfumeSubCategory(
  sub: PerfumeSubCategory | string,
  signal?: AbortSignal,
): Promise<Product[]> {
  const { products } = await fetchPerfumeProducts(signal);
  const scoped = filterProductsBySlug(products, sub);
  return scoped.length ? scoped : products;
}

/** Perfume products for a numeric backend category id. */
export function fetchPerfumeByCategoryId(
  categoryId: number,
  signal?: AbortSignal,
): Promise<Product[]> {
  return fetchProductsByCategoryId(categoryId, signal);
}
