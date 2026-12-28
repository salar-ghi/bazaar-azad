import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/types/product";
import { fetchCategoryAttributes } from "@/lib/api";
import { trackActivityDebounced } from "@/lib/activity";
import type {
  ActiveFilterChip,
  CategoryAttributeDefinition,
  FilterState,
} from "@/lib/filters/types";
import { countActive, parseFilterState, serializeFilterState } from "@/lib/filters/url";
import {
  applyFilters,
  attributeFacet,
  brandFacet,
  mergeCategoryAndVariantDefinitions,
  priceBounds,
  sellerRatingFacet,
  toggleCount,
} from "@/lib/filters/engine";
import { resolveColorHex } from "@/lib/category-mappers";

const EMPTY: FilterState = {
  brands: [],
  inStock: false,
  express: false,
  discounted: false,
  attrs: {},
};

const fa = (n: number) => n.toLocaleString("fa-IR");

/**
 * Global + metadata-driven category EAV attributes + product variants facets,
 * synced with the URL query string.
 *
 * Aligns directly with store-panel's category attribute hierarchy
 * (`GET /api/Category/categories/{id}/attributes` with parent inheritance) and
 * `product.variants[]` (color swatches, size, capacity, material, style, custom).
 */
export function useFacetedFilters(slug: string, products: Product[]) {
  // Derive dominant numeric categoryId from live products when available
  const dominantCategoryId = useMemo(() => {
    const counts = new Map<number, number>();
    for (const p of products) {
      if (typeof p.categoryId === "number" && p.categoryId > 0) {
        counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
      }
    }
    let bestId: number | undefined;
    let bestCount = 0;
    counts.forEach((cnt, id) => {
      if (cnt > bestCount) {
        bestCount = cnt;
        bestId = id;
      }
    });
    return bestId;
  }, [products]);

  const { data: remoteDefs, isLoading: isLoadingDefs } = useQuery({
    queryKey: ["category-attributes", slug, dominantCategoryId ?? 0],
    queryFn: ({ signal }) =>
      fetchCategoryAttributes(slug, signal, dominantCategoryId),
    enabled: slug !== "search" || typeof dominantCategoryId === "number",
    staleTime: 10 * 60 * 1000,
    retry: 0,
  });

  const defs: CategoryAttributeDefinition[] = useMemo(
    () => mergeCategoryAndVariantDefinitions(remoteDefs, products),
    [remoteDefs, products],
  );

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

  const filtered = useMemo(
    () => applyFilters(products, state, defs),
    [products, state, defs],
  );

  const facets = useMemo(() => {
    const computedAttrs = defs.map((def) => ({
      def,
      ...attributeFacet(products, state, defs, def),
    }));
    return {
      brands: brandFacet(products, state, defs),
      inStockCount: toggleCount(products, state, defs, "inStock"),
      expressCount: toggleCount(products, state, defs, "express"),
      discountedCount: toggleCount(products, state, defs, "discounted"),
      sellerRatings: sellerRatingFacet(products, state, defs),
      price: priceBounds(products),
      attributes: computedAttrs,
      variantFacets: computedAttrs.filter((f) => f.def.source === "variant" || f.def.isVariant),
      categoryAttributeFacets: computedAttrs.filter(
        (f) => f.def.source !== "variant" && !f.def.isVariant,
      ),
    };
  }, [products, state, defs]);

  const activeChips: ActiveFilterChip[] = useMemo(() => {
    const chips: ActiveFilterChip[] = [];

    if (state.inStock) {
      chips.push({
        id: "inStock",
        group: "وضعیت",
        label: "فقط کالاهای موجود",
        onRemove: () => update({ inStock: false }),
      });
    }
    if (state.express) {
      chips.push({
        id: "express",
        group: "ارسال",
        label: "ارسال سریع",
        onRemove: () => update({ express: false }),
      });
    }
    if (state.discounted) {
      chips.push({
        id: "discounted",
        group: "پیشنهاد",
        label: "تخفیف‌دارها",
        onRemove: () => update({ discounted: false }),
      });
    }
    if (state.priceMin !== undefined || state.priceMax !== undefined) {
      const lo = state.priceMin ?? facets.price.min;
      const hi = state.priceMax ?? facets.price.max;
      chips.push({
        id: "price",
        group: "قیمت",
        label: `${fa(lo)} تا ${fa(hi)} تومان`,
        onRemove: () => update({ priceMin: undefined, priceMax: undefined }),
      });
    }
    if (state.sellerRating) {
      chips.push({
        id: "sellerRating",
        group: "امتیاز",
        label: `${fa(state.sellerRating)} و بالاتر`,
        onRemove: () => update({ sellerRating: undefined }),
      });
    }
    state.brands.forEach((b) => {
      chips.push({
        id: `brand:${b}`,
        group: "برند",
        label: b,
        onRemove: () => update({ brands: state.brands.filter((x) => x !== b) }),
      });
    });

    for (const def of defs) {
      const sel = state.attrs[def.key];
      if (!sel?.length) continue;

      if (def.type === "boolean") {
        chips.push({
          id: `attr:${def.key}`,
          group: def.name,
          label: def.name,
          onRemove: () => update({ attrs: { ...state.attrs, [def.key]: [] } }),
        });
        continue;
      }

      if (def.type === "range") {
        const [lo, hi] = sel[0].split("-").map(Number);
        const unit = def.unit ? ` ${def.unit}` : "";
        chips.push({
          id: `attr:${def.key}`,
          group: def.name,
          label: `${fa(lo)} تا ${fa(hi)}${unit}`,
          onRemove: () => update({ attrs: { ...state.attrs, [def.key]: [] } }),
        });
        continue;
      }

      const optByVal = new Map((def.options ?? []).map((o) => [o.value, o]));
      sel.forEach((v) => {
        const opt = optByVal.get(v);
        const label = opt?.label ?? v;
        const colorHex =
          opt?.colorHex ??
          (def.variantType === "color" ? resolveColorHex(v, label) : undefined);
        chips.push({
          id: `attr:${def.key}:${v}`,
          group: def.name,
          label: def.unit && !label.includes(def.unit) ? `${label} ${def.unit}` : label,
          colorHex,
          onRemove: () =>
            update({
              attrs: {
                ...state.attrs,
                [def.key]: sel.filter((x) => x !== v),
              },
            }),
        });
      });
    }

    return chips;
  }, [state, defs, facets.price.min, facets.price.max, update]);

  const activeCount = countActive(state);

  // Debounced filter telemetry (captures merchandising demand & zero-result dead-ends)
  const lastTrackedSigRef = useRef<string>("");
  useEffect(() => {
    if (activeCount === 0) {
      lastTrackedSigRef.current = "";
      return;
    }
    const activeAttrKeys = Object.entries(state.attrs)
      .filter(([, values]) => Array.isArray(values) && values.length > 0)
      .map(([k]) => k)
      .sort();
    const signature = JSON.stringify({
      slug,
      brands: state.brands,
      inStock: state.inStock,
      express: state.express,
      discounted: state.discounted,
      priceMin: state.priceMin,
      priceMax: state.priceMax,
      sellerRating: state.sellerRating,
      attrs: state.attrs,
    });
    if (signature === lastTrackedSigRef.current) return;
    lastTrackedSigRef.current = signature;

    trackActivityDebounced(`filter:${slug}`, 600, {
      eventType: "filter_applied",
      entityType: "category",
      entityId: slug,
      quantity: filtered.length,
      metadata: {
        categorySlug: slug,
        activeFilterCount: activeCount,
        resultCount: filtered.length,
        isZeroResult: filtered.length === 0,
        brands: state.brands.join(",") || undefined,
        inStock: state.inStock,
        discounted: state.discounted,
        express: state.express,
        priceMin: state.priceMin,
        priceMax: state.priceMax,
        sellerRating: state.sellerRating,
        attrKeys: activeAttrKeys.join(",") || undefined,
        attrCount: activeAttrKeys.length,
      },
    });
  }, [slug, activeCount, state, filtered.length]);

  return {
    defs,
    isLoadingDefs,
    state,
    update,
    reset,
    filtered,
    facets,
    activeChips,
    activeCount,
  };
}

export type FacetedFilters = ReturnType<typeof useFacetedFilters>;
