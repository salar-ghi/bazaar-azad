import type { CategoryAttributeDefinition, FilterState } from "./types";

/** Reserved query params for global facets. Everything else = attribute/variant key. */
export const GLOBAL_PARAMS = [
  "brand",
  "price_min",
  "price_max",
  "in_stock",
  "express",
  "discounted",
  "seller_rating",
] as const;

const list = (v: string | null) =>
  v ? v.split(",").map(decodeURIComponent).filter(Boolean) : [];

const num = (v: string | null) => {
  if (v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

export function parseFilterState(
  params: URLSearchParams,
  defs: CategoryAttributeDefinition[],
): FilterState {
  const attrs: Record<string, string[]> = {};
  defs.forEach((d) => {
    const v = list(params.get(d.key));
    if (v.length) attrs[d.key] = v;
  });
  return {
    brands: list(params.get("brand")),
    priceMin: num(params.get("price_min")),
    priceMax: num(params.get("price_max")),
    inStock: params.get("in_stock") === "1",
    express: params.get("express") === "1",
    discounted: params.get("discounted") === "1",
    sellerRating: num(params.get("seller_rating")),
    attrs,
  };
}

/** Writes filter state into params, preserving unrelated params (e.g. `q`, `sub`). */
export function serializeFilterState(
  state: FilterState,
  defs: CategoryAttributeDefinition[],
  base: URLSearchParams,
): URLSearchParams {
  const next = new URLSearchParams(base);
  GLOBAL_PARAMS.forEach((k) => next.delete(k));
  defs.forEach((d) => next.delete(d.key));

  const enc = (arr: string[]) => arr.map((v) => v.replace(/,/g, "%2C")).join(",");
  if (state.brands.length) next.set("brand", enc(state.brands));
  if (state.priceMin !== undefined) next.set("price_min", String(state.priceMin));
  if (state.priceMax !== undefined) next.set("price_max", String(state.priceMax));
  if (state.inStock) next.set("in_stock", "1");
  if (state.express) next.set("express", "1");
  if (state.discounted) next.set("discounted", "1");
  if (state.sellerRating) next.set("seller_rating", String(state.sellerRating));
  Object.entries(state.attrs).forEach(([k, v]) => v.length && next.set(k, enc(v)));
  return next;
}

export const countActive = (s: FilterState) =>
  s.brands.length +
  (s.priceMin !== undefined || s.priceMax !== undefined ? 1 : 0) +
  (s.inStock ? 1 : 0) +
  (s.express ? 1 : 0) +
  (s.discounted ? 1 : 0) +
  (s.sellerRating ? 1 : 0) +
  Object.values(s.attrs).reduce((n, v) => n + (v.length ? v.length : 0), 0);
