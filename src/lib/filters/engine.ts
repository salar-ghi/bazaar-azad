import type { Product } from "@/types/product";
import type { CategoryAttributeDefinition, FacetOption, FilterState } from "./types";

// ---------- global field accessors (indexed on every product) --------------

export const effectivePrice = (p: Product) =>
  p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;

export const isInStock = (p: Product) => {
  if (typeof p.stockQuantity === "number") return p.stockQuantity > 0;
  if (p.availability) return !/out|unavailable|ناموجود/i.test(p.availability);
  return true;
};

export const isExpress = (p: Product) => Boolean(p.isFastDelivery);

export const sellerRating = (p: Product) => p.sellerRating ?? 0;

export const SELLER_RATING_STEPS = [4.5, 4, 3.5, 3];

// ---------- attribute accessor ---------------------------------------------

export function attributeValue(p: Product, def: CategoryAttributeDefinition): string | undefined {
  const v =
    p.attributes?.[def.key] ??
    p.attributes?.[def.name] ??
    p.specifications?.[def.name] ??
    p.specifications?.[def.key] ??
    (p.specs?.[def.name] as string | undefined) ??
    (p.specs?.[def.key] as string | undefined);
  if (v === undefined || v === null || v === "") return undefined;
  return String(v).trim();
}

const toNumber = (v?: string) => {
  if (!v) return NaN;
  const latin = v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = latin.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : NaN;
};

// ---------- matching --------------------------------------------------------

type Skip = "brand" | "price" | "inStock" | "express" | "sellerRating" | `attr:${string}` | null;

function matches(p: Product, s: FilterState, defs: CategoryAttributeDefinition[], skip: Skip) {
  if (skip !== "brand" && s.brands.length && !s.brands.includes(p.brand ?? "")) return false;
  if (skip !== "price") {
    const price = effectivePrice(p);
    if (s.priceMin !== undefined && price < s.priceMin) return false;
    if (s.priceMax !== undefined && price > s.priceMax) return false;
  }
  if (skip !== "inStock" && s.inStock && !isInStock(p)) return false;
  if (skip !== "express" && s.express && !isExpress(p)) return false;
  if (skip !== "sellerRating" && s.sellerRating && sellerRating(p) < s.sellerRating) return false;

  for (const def of defs) {
    const selected = s.attrs[def.key];
    if (!selected?.length || skip === `attr:${def.key}`) continue;
    const v = attributeValue(p, def);
    if (def.type === "range") {
      const [lo, hi] = selected[0].split("-").map(Number);
      const n = toNumber(v);
      if (Number.isNaN(n) || (!Number.isNaN(lo) && n < lo) || (!Number.isNaN(hi) && n > hi)) return false;
    } else if (def.type === "boolean") {
      if (!v || /^(false|0|خیر|ندارد)$/i.test(v)) return false;
    } else if (!v || !selected.includes(v)) {
      return false;
    }
  }
  return true;
}

export const applyFilters = (products: Product[], s: FilterState, defs: CategoryAttributeDefinition[]) =>
  products.filter((p) => matches(p, s, defs, null));

// ---------- facet counts (zero-count management) ---------------------------

/**
 * Builds options with counts computed against every OTHER active filter
 * (disjunctive faceting). Options with 0 results are hidden unless selected,
 * so users can never click into a dead end.
 */
function buildOptions(values: string[], selected: string[], labelFor?: (v: string) => string): FacetOption[] {
  const counts = new Map<string, number>();
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  selected.forEach((v) => !counts.has(v) && counts.set(v, 0));
  return [...counts.entries()]
    .map(([value, count]) => ({ value, label: labelFor?.(value) ?? value, count, selected: selected.includes(value) }))
    .filter((o) => o.count > 0 || o.selected);
}

export function brandFacet(products: Product[], s: FilterState, defs: CategoryAttributeDefinition[]) {
  const pool = products.filter((p) => matches(p, s, defs, "brand"));
  return buildOptions(pool.map((p) => p.brand ?? "").filter(Boolean), s.brands).sort((a, b) => b.count - a.count);
}

export function toggleCount(
  products: Product[],
  s: FilterState,
  defs: CategoryAttributeDefinition[],
  key: "inStock" | "express",
) {
  const pool = products.filter((p) => matches(p, s, defs, key));
  return pool.filter(key === "inStock" ? isInStock : isExpress).length;
}

export function sellerRatingFacet(products: Product[], s: FilterState, defs: CategoryAttributeDefinition[]) {
  const pool = products.filter((p) => matches(p, s, defs, "sellerRating"));
  return SELLER_RATING_STEPS.map((step) => ({
    value: String(step),
    label: `${step.toLocaleString("fa-IR")} و بالاتر`,
    count: pool.filter((p) => sellerRating(p) >= step).length,
    selected: s.sellerRating === step,
  })).filter((o) => o.count > 0 || o.selected);
}

export function priceBounds(products: Product[]) {
  if (!products.length) return { min: 0, max: 0 };
  const prices = products.map(effectivePrice);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function attributeFacet(
  products: Product[],
  s: FilterState,
  defs: CategoryAttributeDefinition[],
  def: CategoryAttributeDefinition,
) {
  const pool = products.filter((p) => matches(p, s, defs, `attr:${def.key}`));
  const selected = s.attrs[def.key] ?? [];
  if (def.type === "range") {
    const nums = pool.map((p) => toNumber(attributeValue(p, def))).filter((n) => !Number.isNaN(n));
    return {
      options: [] as FacetOption[],
      min: def.min ?? (nums.length ? Math.min(...nums) : 0),
      max: def.max ?? (nums.length ? Math.max(...nums) : 0),
      count: nums.length,
    };
  }
  if (def.type === "boolean") {
    const count = pool.filter((p) => {
      const v = attributeValue(p, def);
      return v && !/^(false|0|خیر|ندارد)$/i.test(v);
    }).length;
    return { options: [], min: 0, max: 0, count };
  }
  const labelMap = new Map((def.options ?? []).map((o) => [o.value, o.label ?? o.value]));
  const orderMap = new Map((def.options ?? []).map((o, i) => [o.value, o.displayOrder ?? i]));
  const options = buildOptions(
    pool.map((p) => attributeValue(p, def)).filter((v): v is string => Boolean(v)),
    selected,
    (v) => labelMap.get(v) ?? v,
  ).sort((a, b) =>
    orderMap.size ? (orderMap.get(a.value) ?? 999) - (orderMap.get(b.value) ?? 999) : b.count - a.count,
  );
  return { options, min: 0, max: 0, count: options.reduce((n, o) => n + o.count, 0) };
}

// ---------- fallback metadata inference ------------------------------------

const slugKey = (label: string) =>
  label.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^\p{L}\p{N}_]/gu, "");

/**
 * When the backend has no attribute metadata for a category, infer filterable
 * attributes from product specs (labels shared by ≥2 products with ≥2 values).
 */
export function inferAttributeDefinitions(products: Product[], limit = 6): CategoryAttributeDefinition[] {
  const EXCLUDE = new Set(["تأمین‌کننده", "طول", "عرض", "ارتفاع", "وزن", "برند"]);
  const stats = new Map<string, Map<string, number>>();
  products.forEach((p) => {
    const all = { ...(p.specs ?? {}), ...(p.specifications ?? {}) };
    Object.entries(all).forEach(([label, raw]) => {
      if (EXCLUDE.has(label) || raw === undefined || raw === "") return;
      const v = String(raw);
      if (v.length > 40) return;
      const m = stats.get(label) ?? new Map<string, number>();
      m.set(v, (m.get(v) ?? 0) + 1);
      stats.set(label, m);
    });
  });
  return [...stats.entries()]
    .map(([label, values]) => ({ label, values, coverage: [...values.values()].reduce((a, b) => a + b, 0) }))
    .filter((x) => x.values.size >= 2 && x.values.size <= 20 && x.coverage >= 2)
    .sort((a, b) => b.coverage - a.coverage)
    .slice(0, limit)
    .map((x, i) => ({
      key: slugKey(x.label),
      name: x.label,
      type: "multiselect" as const,
      isFilterable: true,
      isSearchable: true,
      displayOrder: i,
    }));
}

export function searchableText(p: Product, defs: CategoryAttributeDefinition[]) {
  return [
    p.name,
    p.brand,
    p.description,
    ...defs.filter((d) => d.isSearchable).map((d) => attributeValue(p, d)),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
