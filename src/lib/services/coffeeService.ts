/**
 * Coffee category service.
 *
 * Backend endpoints used (in order of preference):
 *   1. GET /api/Coffee/Index                       — category page payload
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

export type CoffeeSubCategory =
  | "coffee_beans"
  | "ground_coffee"
  | "instant_coffee"
  | "capsule"
  | "equipment";

/** All coffee products (banner/carousel payload included when available). */
export function fetchCoffeeProducts(signal?: AbortSignal): Promise<CategoryPageData> {
  return fetchCategoryProducts("coffee", signal);
}

/** Products of a coffee sub-category (beans / ground / instant / capsule / equipment). */
export async function fetchCoffeeSubCategory(
  sub: CoffeeSubCategory | string,
  signal?: AbortSignal,
): Promise<Product[]> {
  const { products } = await fetchCoffeeProducts(signal);
  const scoped = filterProductsBySlug(products, sub);
  return scoped.length ? scoped : products;
}

/** Coffee products for a numeric backend category id. */
export function fetchCoffeeByCategoryId(
  categoryId: number,
  signal?: AbortSignal,
): Promise<Product[]> {
  return fetchProductsByCategoryId(categoryId, signal);
}
