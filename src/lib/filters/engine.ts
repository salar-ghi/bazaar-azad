import type { Product, ProductVariant, ProductVariantType } from "@/types/product";
import type { CategoryAttributeDefinition, FacetOption, FilterState } from "./types";
import { resolveColorHex } from "@/lib/category-mappers";

// ---------- global field accessors (indexed on every product) --------------

export const effectivePrice = (p: Product) =>
  p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
    ? p.discountPrice
    : p.price;

export const isInStock = (p: Product) => {
  if (typeof p.stockQuantity === "number") return p.stockQuantity > 0;
  if (p.availability) return !/out|unavailable|discontinued|ناموجود/i.test(p.availability);
  return true;
};

export const isExpress = (p: Product) => Boolean(p.isFastDelivery);

export const isDiscounted = (p: Product) =>
  Boolean(
    (p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price) ||
      (p.originalPrice && p.originalPrice > p.price) ||
      (p.discountPercentage && p.discountPercentage > 0) ||
      (p.discount && p.discount > 0),
  );

export const sellerRating = (p: Product) => p.sellerRating ?? p.rating ?? 0;

export const SELLER_RATING_STEPS = [4.5, 4, 3.5, 3];

// ---------- helpers ---------------------------------------------------------

export const slugKey = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\p{L}\p{N}_]/gu, "");

const SPEC_KEY_PERSIAN_LABELS: Record<string, string> = {
  ram: "رم",
  storage: "حافظه داخلی",
  processor: "پردازنده",
  cpu: "پردازنده",
  gpu: "کارت گرافیک",
  graphics: "کارت گرافیک",
  screen: "نمایشگر",
  display: "نمایشگر",
  battery: "باتری",
  camera: "دوربین",
  os: "سیستم‌عامل",
  connectivity: "اتصال",
  resolution: "رزولوشن",
  refresh: "نرخ نوسازی",
  sensor: "حسگر",
  type: "نوع",
  material: "جنس",
  color: "رنگ",
  size: "سایز",
  capacity: "ظرفیت",
  volume: "حجم",
};

const VARIANT_TYPE_LABELS: Record<ProductVariantType, string> = {
  color: "رنگ",
  size: "سایز",
  capacity: "ظرفیت",
  material: "جنس",
  style: "استایل",
  custom: "تنوع",
};

const toNumber = (v?: string) => {
  if (!v) return NaN;
  const latin = v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = latin.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : NaN;
};

// ---------- attribute & variant value accessors ----------------------------

function variantMatchesDef(v: ProductVariant, def: CategoryAttributeDefinition): boolean {
  if (def.variantType && def.variantType !== "custom" && v.type === def.variantType) {
    return true;
  }
  const cleanKey = def.key.replace(/^v_/, "");
  return (
    slugKey(v.name) === cleanKey ||
    v.name.trim().toLowerCase() === def.name.trim().toLowerCase()
  );
}

/**
 * Returns ALL matching token values a product exposes for a given category
 * attribute OR product variant facet.
 */
export function attributeValuesForProduct(
  p: Product,
  def: CategoryAttributeDefinition,
): string[] {
  const out = new Set<string>();

  // 1. Product variants (when facet is sourced from variants or flagged as variant)
  if ((def.source === "variant" || def.isVariant) && p.variants?.length) {
    for (const v of p.variants) {
      if (!variantMatchesDef(v, def)) continue;
      for (const opt of v.options ?? []) {
        if (opt.isAvailable === false) continue;
        const token = (opt.name || opt.value || "").trim();
        if (token) out.add(token);
      }
    }
    if (out.size > 0) return [...out];
  }

  // Fallback for color variant when product only carries top-level `product.color`
  if (def.variantType === "color" && p.color?.trim()) {
    return [p.color.trim()];
  }

  // 2. Store-panel typed EAV `attributeValues[]`
  if (p.attributeValues?.length) {
    const matched = p.attributeValues.find(
      (av) =>
        (def.attributeDefinitionId != null &&
          av.attributeDefinitionId === def.attributeDefinitionId) ||
        (av.attributeCode && av.attributeCode.toLowerCase() === def.key.toLowerCase()) ||
        (av.attributeName && av.attributeName.trim() === def.name.trim()),
    );
    if (matched) {
      const dt = def.dataType;
      if (dt === "Select" || (matched.attributeOptionId != null && !matched.attributeOptionIds?.length)) {
        if (matched.attributeOptionId != null) {
          out.add(String(matched.attributeOptionId));
        } else if (matched.optionLabel) {
          out.add(String(matched.optionLabel).trim());
        }
      } else if (dt === "MultiSelect" || (matched.attributeOptionIds && matched.attributeOptionIds.length > 0)) {
        (matched.attributeOptionIds ?? []).forEach((id) => out.add(String(id)));
      } else if (dt === "Boolean" || matched.boolValue != null) {
        if (matched.boolValue != null) out.add(String(matched.boolValue));
      } else if (dt === "Integer" || matched.intValue != null) {
        if (matched.intValue != null) out.add(String(matched.intValue));
      } else if (dt === "Decimal" || matched.decimalValue != null) {
        if (matched.decimalValue != null) out.add(String(matched.decimalValue));
      } else if (dt === "Date" || matched.dateValue) {
        if (matched.dateValue) out.add(String(matched.dateValue).slice(0, 10));
      } else if (matched.stringValue) {
        out.add(String(matched.stringValue).trim());
      } else if (matched.value != null && String(matched.value).trim() !== "") {
        out.add(String(matched.value).trim());
      }
      if (out.size > 0) return [...out];
    }
  }

  // 3. Flat attributes / specifications / specs lookup
  const raw =
    p.attributes?.[def.key] ??
    p.attributes?.[def.name] ??
    p.specifications?.[def.name] ??
    p.specifications?.[def.key] ??
    p.specs?.[def.name] ??
    p.specs?.[def.key];

  if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
    const str = String(raw).trim();
    // If def.options uses numeric IDs from store-panel, map label/value back to option value
    if (def.options?.length) {
      const byText = def.options.find(
        (o) =>
          o.value.toLowerCase() === str.toLowerCase() ||
          (o.label && o.label.toLowerCase() === str.toLowerCase()),
      );
      if (byText) return [byText.value];
    }
    return [str];
  }

  return [];
}

/** Single-value compatibility helper. */
export function attributeValue(
  p: Product,
  def: CategoryAttributeDefinition,
): string | undefined {
  return attributeValuesForProduct(p, def)[0];
}

// ---------- matching --------------------------------------------------------

type Skip =
  | "brand"
  | "price"
  | "inStock"
  | "express"
  | "discounted"
  | "sellerRating"
  | `attr:${string}`
  | null;

function matches(
  p: Product,
  s: FilterState,
  defs: CategoryAttributeDefinition[],
  skip: Skip,
) {
  if (skip !== "brand" && s.brands.length && !s.brands.includes(p.brand ?? ""))
    return false;
  if (skip !== "price") {
    const price = effectivePrice(p);
    if (s.priceMin !== undefined && price < s.priceMin) return false;
    if (s.priceMax !== undefined && price > s.priceMax) return false;
  }
  if (skip !== "inStock" && s.inStock && !isInStock(p)) return false;
  if (skip !== "express" && s.express && !isExpress(p)) return false;
  if (skip !== "discounted" && s.discounted && !isDiscounted(p)) return false;
  if (skip !== "sellerRating" && s.sellerRating && sellerRating(p) < s.sellerRating)
    return false;

  for (const def of defs) {
    const selected = s.attrs[def.key];
    if (!selected?.length || skip === `attr:${def.key}`) continue;
    const vals = attributeValuesForProduct(p, def);
    if (def.type === "range") {
      const [lo, hi] = selected[0].split("-").map(Number);
      const n = toNumber(vals[0]);
      if (
        Number.isNaN(n) ||
        (!Number.isNaN(lo) && n < lo) ||
        (!Number.isNaN(hi) && n > hi)
      ) {
        return false;
      }
    } else if (def.type === "boolean") {
      const first = vals[0];
      if (!first || /^(false|0|خیر|ندارد)$/i.test(first)) return false;
    } else {
      // OR within a single facet, AND across facets
      if (!vals.some((v) => selected.includes(v))) return false;
    }
  }
  return true;
}

export const applyFilters = (
  products: Product[],
  s: FilterState,
  defs: CategoryAttributeDefinition[],
) => products.filter((p) => matches(p, s, defs, null));

// ---------- facet counts (disjunctive zero-count management) ---------------

function buildOptions(
  productValueLists: string[][],
  selected: string[],
  labelFor?: (v: string) => string,
  colorFor?: (v: string) => string | undefined,
): FacetOption[] {
  const counts = new Map<string, number>();
  // Count distinct products matching each option (not duplicate tokens on same product)
  productValueLists.forEach((vals) => {
    const unique = new Set(vals);
    unique.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  });
  selected.forEach((v) => {
    if (!counts.has(v)) counts.set(v, 0);
  });
  return [...counts.entries()]
    .map(([value, count]) => ({
      value,
      label: labelFor?.(value) ?? value,
      count,
      selected: selected.includes(value),
      colorHex: colorFor?.(value),
    }))
    .filter((o) => o.count > 0 || o.selected);
}

export function brandFacet(
  products: Product[],
  s: FilterState,
  defs: CategoryAttributeDefinition[],
) {
  const pool = products.filter((p) => matches(p, s, defs, "brand"));
  return buildOptions(
    pool.map((p) => (p.brand ? [p.brand] : [])),
    s.brands,
  ).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "fa"));
}

export function toggleCount(
  products: Product[],
  s: FilterState,
  defs: CategoryAttributeDefinition[],
  key: "inStock" | "express" | "discounted",
) {
  const pool = products.filter((p) => matches(p, s, defs, key));
  if (key === "inStock") return pool.filter(isInStock).length;
  if (key === "express") return pool.filter(isExpress).length;
  return pool.filter(isDiscounted).length;
}

export function sellerRatingFacet(
  products: Product[],
  s: FilterState,
  defs: CategoryAttributeDefinition[],
) {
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
    const nums = pool
      .map((p) => toNumber(attributeValue(p, def)))
      .filter((n) => !Number.isNaN(n));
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
    return { options: [] as FacetOption[], min: 0, max: 0, count };
  }

  const labelMap = new Map((def.options ?? []).map((o) => [o.value, o.label ?? o.value]));
  const orderMap = new Map(
    (def.options ?? []).map((o, i) => [o.value, o.displayOrder ?? i]),
  );
  const colorMap = new Map(
    (def.options ?? [])
      .filter((o) => Boolean(o.colorHex))
      .map((o) => [o.value, o.colorHex!]),
  );

  const options = buildOptions(
    pool.map((p) => attributeValuesForProduct(p, def)),
    selected,
    (v) => labelMap.get(v) ?? v,
    (v) =>
      colorMap.get(v) ??
      (def.variantType === "color" ? resolveColorHex(v, labelMap.get(v) ?? v) : undefined),
  ).sort((a, b) =>
    orderMap.size
      ? (orderMap.get(a.value) ?? 999) - (orderMap.get(b.value) ?? 999)
      : b.count - a.count || a.label.localeCompare(b.label, "fa"),
  );

  return {
    options,
    min: 0,
    max: 0,
    count: options.reduce((n, o) => n + o.count, 0),
  };
}

// ---------- dynamic variant & fallback attribute inference ------------------

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "2XL", "3XL"];

function compareVariantOptionOrder(a: string, b: string): number {
  const ai = SIZE_ORDER.indexOf(a.toUpperCase());
  const bi = SIZE_ORDER.indexOf(b.toUpperCase());
  if (ai !== -1 && bi !== -1) return ai - bi;
  const an = toNumber(a);
  const bn = toNumber(b);
  if (!Number.isNaN(an) && !Number.isNaN(bn) && an !== bn) {
    // Handle TB vs GB (1TB > 512GB)
    const aScale = /tb|ترابایت/i.test(a) ? 1024 : /l|لیتر/i.test(a) && !/ml|میلی/i.test(a) ? 1000 : 1;
    const bScale = /tb|ترابایت/i.test(b) ? 1024 : /l|لیتر/i.test(b) && !/ml|میلی/i.test(b) ? 1000 : 1;
    return an * aScale - bn * bScale;
  }
  return a.localeCompare(b, "fa");
}

/**
 * Automatically extracts dynamic filterable variant facets from products'
 * `variants[]` (color swatches, size, capacity, material, style, custom).
 */
export function inferVariantDefinitions(
  products: Product[],
): CategoryAttributeDefinition[] {
  type Bucket = {
    key: string;
    name: string;
    type: ProductVariantType;
    order: number;
    options: Map<string, { value: string; label: string; colorHex?: string }>;
  };

  const buckets = new Map<string, Bucket>();

  for (const p of products) {
    if (!p.variants?.length) continue;
    for (const v of p.variants) {
      const availableOpts = (v.options ?? []).filter((o) => o.isAvailable !== false);
      if (availableOpts.length === 0) continue;

      const groupId = v.type !== "custom" ? v.type : `custom_${slugKey(v.name)}`;
      const existing = buckets.get(groupId);
      const bucket: Bucket = existing ?? {
        key: `v_${v.type !== "custom" ? v.type : slugKey(v.name)}`,
        name: v.name?.trim() || VARIANT_TYPE_LABELS[v.type] || "تنوع",
        type: v.type,
        order:
          v.type === "color"
            ? 0
            : v.type === "capacity"
            ? 1
            : v.type === "size"
            ? 2
            : 10 + (v.displayOrder ?? 0),
        options: new Map(),
      };

      for (const opt of availableOpts) {
        const label = (opt.name || opt.value || "").trim();
        if (!label) continue;
        const hex =
          v.type === "color" ? resolveColorHex(opt.value, opt.name) : undefined;
        if (!bucket.options.has(label)) {
          bucket.options.set(label, { value: label, label, colorHex: hex });
        } else if (hex && !bucket.options.get(label)?.colorHex) {
          bucket.options.get(label)!.colorHex = hex;
        }
      }

      buckets.set(groupId, bucket);
    }
  }

  // Fallback color facet if no product defined a color variant, yet ≥2 products carry `product.color`
  if (!buckets.has("color")) {
    const colorOpts = new Map<string, { value: string; label: string; colorHex?: string }>();
    for (const p of products) {
      const c = p.color?.trim();
      if (!c) continue;
      if (!colorOpts.has(c)) {
        colorOpts.set(c, { value: c, label: c, colorHex: resolveColorHex(c, c) });
      }
    }
    if (colorOpts.size >= 2) {
      buckets.set("color", {
        key: "v_color",
        name: "رنگ",
        type: "color",
        order: 0,
        options: colorOpts,
      });
    }
  }

  return [...buckets.values()]
    .filter((b) => b.options.size >= 1)
    .sort((a, b) => a.order - b.order)
    .map((b, idx) => ({
      key: b.key,
      name: b.name,
      type: "multiselect" as const,
      isFilterable: true,
      isSearchable: true,
      isVariant: true,
      variantType: b.type,
      source: "variant" as const,
      displayOrder: idx,
      options: [...b.options.values()]
        .sort((a, c) => compareVariantOptionOrder(a.label, c.label))
        .map((o, oi) => ({ ...o, displayOrder: oi })),
    }));
}

/**
 * When the backend has no attribute metadata for a category, infer filterable
 * attributes from product specs / attributes (labels with ≥2 distinct values).
 */
export function inferAttributeDefinitions(
  products: Product[],
  limit = 6,
): CategoryAttributeDefinition[] {
  const EXCLUDE = new Set([
    "تأمین‌کننده",
    "طول",
    "عرض",
    "ارتفاع",
    "وزن",
    "weight",
    "برند",
    "brand",
    "مدل",
    "model",
  ]);
  const stats = new Map<string, { rawKey: string; label: string; values: Map<string, number> }>();

  products.forEach((p) => {
    const all: Record<string, unknown> = {
      ...(p.specs ?? {}),
      ...(p.specifications ?? {}),
      ...(p.attributes ?? {}),
    };
    Object.entries(all).forEach(([rawKey, raw]) => {
      const lowerKey = rawKey.trim().toLowerCase();
      if (EXCLUDE.has(rawKey.trim()) || EXCLUDE.has(lowerKey) || raw === undefined || raw === "") {
        return;
      }
      const v = String(raw).trim();
      if (!v || v.length > 42) return;
      const displayLabel = SPEC_KEY_PERSIAN_LABELS[lowerKey] ?? rawKey.trim();
      const bucket = stats.get(displayLabel) ?? {
        rawKey,
        label: displayLabel,
        values: new Map<string, number>(),
      };
      bucket.values.set(v, (bucket.values.get(v) ?? 0) + 1);
      stats.set(displayLabel, bucket);
    });
  });

  return [...stats.values()]
    .map((entry) => ({
      ...entry,
      coverage: [...entry.values.values()].reduce((a, b) => a + b, 0),
    }))
    .filter((x) => x.values.size >= 2 && x.values.size <= 24 && x.coverage >= 2)
    .sort((a, b) => b.coverage - a.coverage)
    .slice(0, limit)
    .map((x, i) => ({
      key: slugKey(x.rawKey) || slugKey(x.label),
      name: x.label,
      type: "multiselect" as const,
      isFilterable: true,
      isSearchable: true,
      source: "inferred" as const,
      displayOrder: i,
    }));
}

/**
 * Merges backend category EAV attribute definitions (or inferred fallback)
 * with dynamic product variant definitions without duplicating overlapping facets.
 */
export function mergeCategoryAndVariantDefinitions(
  remoteDefs: CategoryAttributeDefinition[] | undefined,
  products: Product[],
): CategoryAttributeDefinition[] {
  const categoryDefs = (remoteDefs ?? [])
    .filter((d) => d && d.key && d.isFilterable !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const attrDefs =
    categoryDefs.length > 0 ? categoryDefs : inferAttributeDefinitions(products);

  const variantDefs = inferVariantDefinitions(products);

  // Deduplicate variant facets that already match a category attribute by name or key
  const mergedAttrs = attrDefs.map((attr) => {
    const overlappingVariant = variantDefs.find(
      (v) =>
        v.name.trim().toLowerCase() === attr.name.trim().toLowerCase() ||
        v.key.replace(/^v_/, "") === attr.key.toLowerCase(),
    );
    if (overlappingVariant && attr.isVariant) {
      return {
        ...attr,
        variantType: attr.variantType ?? overlappingVariant.variantType,
        options: attr.options?.length ? attr.options : overlappingVariant.options,
      };
    }
    return attr;
  });

  const existingNames = new Set(mergedAttrs.map((d) => d.name.trim().toLowerCase()));
  const existingKeys = new Set(mergedAttrs.map((d) => d.key.toLowerCase()));

  const uniqueVariants = variantDefs.filter(
    (v) =>
      !existingNames.has(v.name.trim().toLowerCase()) &&
      !existingKeys.has(v.key.toLowerCase()) &&
      !existingKeys.has(v.key.replace(/^v_/, "").toLowerCase()),
  );

  // Present variants first (high-intent visual swatches & size/capacity pills), then category attributes
  return [...uniqueVariants, ...mergedAttrs];
}

export function searchableText(p: Product, defs: CategoryAttributeDefinition[]) {
  const variantTokens = (p.variants ?? []).flatMap((v) =>
    v.options.map((o) => `${v.name} ${o.name}`),
  );
  return [
    p.name,
    p.brand,
    p.model,
    p.description,
    ...(p.tags ?? []),
    ...variantTokens,
    ...defs.filter((d) => d.isSearchable).flatMap((d) => attributeValuesForProduct(p, d)),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/**
 * Resolves store-panel typed `ProductAttributeValue[]` (including Select option IDs,
 * MultiSelect option ID arrays, Boolean, numeric values with units) into human-readable
 * label -> display value pairs using the category's `CategoryAttributeDefinition[]`.
 */
export function resolveAttributeValuesToSpecs(
  attributeValues: Product["attributeValues"],
  defs: CategoryAttributeDefinition[],
): Record<string, string> {
  const specs: Record<string, string> = {};
  if (!attributeValues?.length || !defs.length) return specs;

  for (const av of attributeValues) {
    const def = defs.find(
      (d) =>
        (d.attributeDefinitionId != null &&
          av.attributeDefinitionId === d.attributeDefinitionId) ||
        (av.attributeCode && d.key.toLowerCase() === av.attributeCode.toLowerCase()) ||
        (av.attributeName && d.name.trim() === av.attributeName.trim()),
    );
    if (!def) continue;

    const unit = def.unit ? ` ${def.unit}` : "";
    const optMap = new Map<string, string>();
    (def.options ?? []).forEach((o) => {
      const label = o.label || o.value;
      if (o.id != null) optMap.set(String(o.id), label);
      optMap.set(String(o.value), label);
    });

    let rendered: string | undefined;
    if (av.attributeOptionIds && av.attributeOptionIds.length > 0) {
      const labels = av.attributeOptionIds
        .map((id) => optMap.get(String(id)))
        .filter((v): v is string => Boolean(v));
      if (labels.length > 0) rendered = labels.join("، ");
    } else if (av.attributeOptionId != null) {
      rendered = optMap.get(String(av.attributeOptionId)) ?? av.optionLabel ?? undefined;
    } else if (av.boolValue != null) {
      rendered = av.boolValue ? "بله" : "خیر";
    } else if (av.intValue != null) {
      rendered = `${av.intValue.toLocaleString("fa-IR")}${unit}`;
    } else if (av.decimalValue != null) {
      rendered = `${av.decimalValue.toLocaleString("fa-IR")}${unit}`;
    } else if (av.dateValue) {
      rendered = String(av.dateValue).slice(0, 10);
    } else if (av.stringValue && av.stringValue.trim() !== "") {
      rendered = `${av.stringValue.trim()}${unit}`;
    }

    if (rendered) {
      specs[def.name] = rendered;
    }
  }

  return specs;
}

/**
 * Extracts concise high-signal spec chips to render on enterprise product cards.
 * Uses backend category attribute definitions when present (resolving Select/MultiSelect
 * option IDs to Persian labels) and falls back cleanly to specifications/specs.
 */
export function extractProductCardHighlights(
  product: Product,
  defs?: CategoryAttributeDefinition[],
  limit = 3,
): Array<{ label: string; value: string }> {
  const results: Array<{ label: string; value: string }> = [];
  const seenLabels = new Set<string>();

  const SKIP_LABELS = new Set([
    "تأمین‌کننده",
    "برند",
    "brand",
    "مدل",
    "model",
    "طول",
    "عرض",
    "ارتفاع",
    "وزن",
    "weight",
    "رنگ",
    "color",
  ]);

  // 1. Prefer category-defined non-variant attributes in display order
  if (defs?.length) {
    for (const def of defs) {
      if (results.length >= limit) break;
      if (def.source === "variant" || def.isVariant) continue;
      if (SKIP_LABELS.has(def.name.trim().toLowerCase())) continue;

      const vals = attributeValuesForProduct(product, def);
      if (!vals.length) continue;

      const labelMap = new Map((def.options ?? []).map((o) => [o.value, o.label ?? o.value]));
      const rendered = vals
        .map((v) => {
          if (def.type === "boolean") return /^(true|1|بله|دارد)$/i.test(v) ? "دارد" : "ندارد";
          return labelMap.get(v) ?? v;
        })
        .filter(Boolean)
        .slice(0, 2)
        .join("، ");

      if (!rendered || rendered.length > 26) continue;
      const withUnit = def.unit && !rendered.includes(def.unit) ? `${rendered} ${def.unit}` : rendered;
      results.push({ label: def.name, value: withUnit });
      seenLabels.add(def.name.trim().toLowerCase());
    }
  }

  // 2. Supplement from specifications / specs / attributes
  if (results.length < limit) {
    const rawEntries = Object.entries({
      ...(product.specifications ?? {}),
      ...(product.specs ?? {}),
      ...(product.attributes ?? {}),
    });

    for (const [k, raw] of rawEntries) {
      if (results.length >= limit) break;
      const lower = k.trim().toLowerCase();
      const persianLabel = SPEC_KEY_PERSIAN_LABELS[lower] ?? k.trim();
      if (
        SKIP_LABELS.has(lower) ||
        SKIP_LABELS.has(persianLabel.toLowerCase()) ||
        seenLabels.has(persianLabel.toLowerCase())
      ) {
        continue;
      }
      const val = String(raw ?? "").trim();
      if (!val || val.length > 24) continue;
      results.push({ label: persianLabel, value: val });
      seenLabels.add(persianLabel.toLowerCase());
    }
  }

  return results;
}
