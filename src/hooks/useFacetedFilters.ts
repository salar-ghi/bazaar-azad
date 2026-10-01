import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/types/product";
import { fetchCategoryAttributes } from "@/lib/api";
import type { CategoryAttributeDefinition, FilterState } from "@/lib/filters/types";
import { countActive, parseFilterState, serializeFilterState } from "@/lib/filters/url";
import {
  applyFilters,
  attributeFacet,
  brandFacet,
  inferAttributeDefinitions,
  priceBounds,
  sellerRatingFacet,
  toggleCount,
} from "@/lib/filters/engine";

const EMPTY: FilterState = { brands: [], inStock: false, express: false, attrs: {} };

/**
 * Global + metadata-driven category facets, persisted in the URL query.
 * Attribute metadata comes from the backend; when unavailable it is inferred
 * from product specifications.
 */
export function useFacetedFilters(slug: string, products: Product[]) {
  const { data: remoteDefs } = useQuery({
    queryKey: ["category-attributes", slug],
    queryFn: ({ signal }) => fetchCategoryAttributes(slug, signal),
    staleTime: 10 * 60 * 1000,
    retry: 0,
  });

  const defs: CategoryAttributeDefinition[] = useMemo(() => {
    const fromApi = (remoteDefs ?? [])
      .filter((d) => d && d.key && d.isFilterable !== false)
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    return fromApi.length ? fromApi : inferAttributeDefinitions(products);
  }, [remoteDefs, products]);

  const [params, setParams] = useSearchParams();
  const state = useMemo(() => parseFilterState(params, defs), [params, defs]);

  const update = useCallback(
    (patch: Partial<FilterState>) => {
      const next = { ...state, ...patch };
      setParams(serializeFilterState(next, defs, params), { replace: true });
    },
    [state, defs, params, setParams],
  );

  const reset = useCallback(() => update(EMPTY), [update]);

  const filtered = useMemo(() => applyFilters(products, state, defs), [products, state, defs]);

  const facets = useMemo(
    () => ({
      brands: brandFacet(products, state, defs),
      inStockCount: toggleCount(products, state, defs, "inStock"),
      expressCount: toggleCount(products, state, defs, "express"),
      sellerRatings: sellerRatingFacet(products, state, defs),
      price: priceBounds(products),
      attributes: defs.map((def) => ({ def, ...attributeFacet(products, state, defs, def) })),
    }),
    [products, state, defs],
  );

  return { defs, state, update, reset, filtered, facets, activeCount: countActive(state) };
}

export type FacetedFilters = ReturnType<typeof useFacetedFilters>;
