/**
 * Maps API DTOs (which may carry base64 image payloads, store-panel EAV
 * `attributeValues`, and structured `variants`) into the shapes used by the UI
 * components. Image fields are normalized through `toImageSrc` so consumers
 * can render them directly as <img src>.
 */
import { toImageSrc } from "@/lib/base64";
import type {
  ApiProduct,
  ApiHeroBanner,
  ApiPromoBanner,
  ApiCategory,
} from "@/lib/api";
import type {
  PricingStrategy,
  Product,
  ProductAttributeValue,
  ProductContentBlock,
  ProductContentBlockType,
  ProductVariant,
  ProductVariantOption,
  ProductVariantType,
} from "@/types/product";

/** Common Persian / English color name → hex map for swatch display. */
export const KNOWN_COLOR_HEX: Record<string, string> = {
  قرمز: "#ef4444",
  red: "#ef4444",
  آبی: "#3b82f6",
  blue: "#3b82f6",
  "آبی تیتانیوم": "#3b5978",
  "آبی تیره": "#1e3a8a",
  سرمه‌ای: "#1e3a5f",
  navy: "#1e3a5f",
  سبز: "#22c55e",
  green: "#22c55e",
  زیتونی: "#65a30d",
  زرد: "#eab308",
  yellow: "#eab308",
  طلایی: "#d4af37",
  gold: "#d4af37",
  مشکی: "#171717",
  سیاه: "#171717",
  black: "#171717",
  "مشکی تیتانیوم": "#262626",
  سفید: "#f8fafc",
  white: "#f8fafc",
  "سفید تیتانیوم": "#e5e7eb",
  نقره‌ای: "#cbd5e1",
  silver: "#cbd5e1",
  خاکستری: "#6b7280",
  طوسی: "#6b7280",
  gray: "#6b7280",
  grey: "#6b7280",
  تیتانیوم: "#8c8984",
  "تیتانیوم طبیعی": "#9a958d",
  صورتی: "#ec4899",
  pink: "#ec4899",
  رزگلد: "#e8a598",
  بنفش: "#a855f7",
  purple: "#a855f7",
  نارنجی: "#f97316",
  orange: "#f97316",
  قهوه‌ای: "#78350f",
  brown: "#78350f",
  بژ: "#d6c6b2",
  کرم: "#f5efe6",
  فیروزه‌ای: "#06b6d4",
  cyan: "#06b6d4",
};

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function resolveColorHex(value?: string, name?: string): string | undefined {
  const v = (value ?? "").trim();
  if (HEX_COLOR_RE.test(v)) return v;
  const byValue = KNOWN_COLOR_HEX[v.toLowerCase()];
  if (byValue) return byValue;
  const n = (name ?? "").trim();
  if (HEX_COLOR_RE.test(n)) return n;
  const byName = KNOWN_COLOR_HEX[n.toLowerCase()];
  if (byName) return byName;
  // Partial Persian color match (e.g. "مشکی مات" -> "#171717")
  for (const [k, hex] of Object.entries(KNOWN_COLOR_HEX)) {
    if (k.length >= 3 && (n.toLowerCase().includes(k) || v.toLowerCase().includes(k))) {
      return hex;
    }
  }
  return undefined;
}

function inferVariantType(name: string, explicitType?: string): ProductVariantType {
  const valid: ProductVariantType[] = [
    "color",
    "size",
    "material",
    "style",
    "capacity",
    "custom",
  ];
  if (explicitType && valid.includes(explicitType as ProductVariantType)) {
    return explicitType as ProductVariantType;
  }
  const n = name.trim().toLowerCase();
  if (/رنگ|color|colour/.test(n)) return "color";
  if (/سایز|اندازه|size/.test(n)) return "size";
  if (/ظرفیت|حافظه|حجم|وزن|capacity|storage|volume|ml/.test(n)) return "capacity";
  if (/جنس|متریال|material/.test(n)) return "material";
  if (/استایل|مدل|style/.test(n)) return "style";
  return "custom";
}

/**
 * Normalizes both:
 *  - store-panel structured `ProductVariant[]` (`{ id, name, type, options: [...] }`)
 *  - legacy flat `ApiProductVariant[]` (`{ id, variantName, sku, price, attributes }`)
 */
export function normalizeProductVariants(rawVariants: unknown): ProductVariant[] {
  if (!Array.isArray(rawVariants) || rawVariants.length === 0) return [];

  const structured: ProductVariant[] = [];
  const flatBuckets = new Map<
    string,
    { type: ProductVariantType; options: Map<string, ProductVariantOption> }
  >();

  for (const raw of rawVariants as any[]) {
    if (!raw || typeof raw !== "object") continue;

    // 1. Store-panel structured variant with options[]
    if (Array.isArray(raw.options)) {
      const name = String(raw.name ?? raw.variantName ?? "تنوع").trim();
      if (!name) continue;
      const type = inferVariantType(name, raw.type);
      const options: ProductVariantOption[] = raw.options
        .filter((o: any) => o && (o.name || o.value))
        .map((o: any) => {
          const optName = String(o.name ?? o.label ?? o.value ?? "").trim();
          const optVal = String(o.value ?? o.name ?? "").trim();
          return {
            id: typeof o.id === "number" ? o.id : undefined,
            name: optName || optVal,
            value: optVal || optName,
            priceAdjustment:
              typeof o.priceAdjustment === "number" ? o.priceAdjustment : 0,
            stockQuantity:
              typeof o.stockQuantity === "number" ? o.stockQuantity : undefined,
            sku: o.sku ? String(o.sku) : undefined,
            isAvailable: o.isAvailable !== false,
          };
        });

      if (options.length > 0) {
        structured.push({
          id: typeof raw.id === "number" ? raw.id : undefined,
          name,
          type,
          options,
          required: Boolean(raw.required),
          displayOrder: typeof raw.displayOrder === "number" ? raw.displayOrder : structured.length,
        });
      }
      continue;
    }

    // 2. Legacy flat variant `{ variantName, attributes: { رنگ: "مشکی", ... }, price, sku }`
    if (raw.attributes && typeof raw.attributes === "object") {
      for (const [k, v] of Object.entries(raw.attributes)) {
        const keyName = String(k).trim();
        const valStr = String(v ?? "").trim();
        if (!keyName || !valStr) continue;
        const type = inferVariantType(keyName);
        const bucket = flatBuckets.get(keyName) ?? {
          type,
          options: new Map<string, ProductVariantOption>(),
        };
        if (!bucket.options.has(valStr)) {
          bucket.options.set(valStr, {
            id: typeof raw.id === "number" ? raw.id : undefined,
            name: valStr,
            value: type === "color" ? (resolveColorHex(valStr, valStr) ?? valStr) : valStr,
            priceAdjustment: typeof raw.priceAdjustment === "number" ? raw.priceAdjustment : 0,
            stockQuantity: typeof raw.stockQuantity === "number" ? raw.stockQuantity : undefined,
            sku: raw.sku ? String(raw.sku) : undefined,
            isAvailable: raw.isAvailable !== false,
          });
        }
        flatBuckets.set(keyName, bucket);
      }
    } else if (raw.variantName) {
      const valStr = String(raw.variantName).trim();
      if (!valStr) continue;
      const bucket = flatBuckets.get("انتخاب") ?? {
        type: "custom" as ProductVariantType,
        options: new Map<string, ProductVariantOption>(),
      };
      bucket.options.set(valStr, {
        id: typeof raw.id === "number" ? raw.id : undefined,
        name: valStr,
        value: valStr,
        sku: raw.sku ? String(raw.sku) : undefined,
        isAvailable: raw.isAvailable !== false,
      });
      flatBuckets.set("انتخاب", bucket);
    }
  }

  let order = structured.length;
  for (const [name, bucket] of flatBuckets.entries()) {
    structured.push({
      name,
      type: bucket.type,
      options: Array.from(bucket.options.values()),
      displayOrder: order++,
    });
  }

  return structured.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

/**
 * Returns true when a variant explicitly tracks per-option stock
 * (at least one option reports a positive numeric stockQuantity).
 * Prevents untracked default 0 values from marking available items sold out.
 */
export function isVariantStockTracked(variant?: ProductVariant): boolean {
  if (!variant?.options?.length) return false;
  return variant.options.some(
    (o) => typeof o.stockQuantity === "number" && o.stockQuantity > 0,
  );
}

export function isProductOptionOutOfStock(
  option: ProductVariantOption,
  variant?: ProductVariant,
): boolean {
  if (option.isAvailable === false) return true;
  return option.stockQuantity === 0 && isVariantStockTracked(variant);
}

export function getEffectiveStock(
  product: Pick<Product, "stockQuantity" | "variants">,
  selectedVariants?: Record<string, ProductVariantOption>,
): number | undefined {
  const variantsByName = new Map(
    (product.variants ?? []).map((v) => [v.name, v]),
  );
  let variantStock: number | undefined;

  if (selectedVariants) {
    for (const [variantName, opt] of Object.entries(selectedVariants)) {
      if (typeof opt.stockQuantity !== "number") continue;
      const variant = variantsByName.get(variantName);
      if (opt.stockQuantity === 0 && !isVariantStockTracked(variant)) {
        continue;
      }
      variantStock =
        variantStock === undefined
          ? opt.stockQuantity
          : Math.min(variantStock, opt.stockQuantity);
    }
  }

  return variantStock ?? product.stockQuantity;
}

export function isProductOutOfStock(
  product: Pick<Product, "isInStock" | "availability" | "stockQuantity" | "variants">,
  selectedVariants?: Record<string, ProductVariantOption>,
): boolean {
  if (product.isInStock === false) return true;
  const availability = product.availability?.toLowerCase();
  if (
    availability === "unavailable" ||
    availability === "out_of_stock" ||
    availability === "discontinued"
  ) {
    return true;
  }
  const effectiveStock = getEffectiveStock(product, selectedVariants);
  return availability !== "available" && effectiveStock === 0;
}

/** Extracts a displayable string from a store-panel typed `ProductAttributeValue`. */
export function extractAttributeValueDisplay(a: any): string | undefined {
  if (!a || typeof a !== "object") return undefined;
  if (a.optionLabels && Array.isArray(a.optionLabels) && a.optionLabels.length > 0) {
    return a.optionLabels.filter(Boolean).join("، ");
  }
  if (a.optionLabel != null && String(a.optionLabel).trim() !== "") {
    return String(a.optionLabel).trim();
  }
  if (a.stringValue != null && String(a.stringValue).trim() !== "") {
    return String(a.stringValue).trim();
  }
  if (a.intValue != null) return String(a.intValue);
  if (a.decimalValue != null) return String(a.decimalValue);
  if (a.boolValue != null) return a.boolValue ? "بله" : "خیر";
  if (a.dateValue != null && String(a.dateValue).trim() !== "") {
    return String(a.dateValue).slice(0, 10);
  }
  if (a.value != null && String(a.value).trim() !== "") {
    return String(a.value).trim();
  }
  return undefined;
}

export function normalizeContentBlocks(raw: unknown): ProductContentBlock[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  return raw
    .map((b: any, idx: number): ProductContentBlock | null => {
      if (!b || typeof b !== "object") return null;
      const type = String(b.type ?? "paragraph").trim().toLowerCase() as ProductContentBlockType;
      const text = typeof b.text === "string" ? b.text.trim() : undefined;
      const rawImg = b.image ?? b.imageUrl;
      const image = rawImg ? toImageSrc(String(rawImg), "image/webp", "") : undefined;
      const caption = typeof b.caption === "string" ? b.caption.trim() : undefined;
      if (type !== "divider" && !text && !image) return null;
      return {
        id: b.id ? String(b.id) : `block-${idx}`,
        type,
        text: text || undefined,
        image: image || undefined,
        caption: caption || undefined,
        sortOrder: typeof b.sortOrder === "number" ? b.sortOrder : idx,
      };
    })
    .filter((b): b is ProductContentBlock => b !== null)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function resolveFallbackPrice(
  strategy: string | undefined,
  prices?: Array<{
    amount?: number;
    sellingPrice?: number;
    quantity?: number;
    soldQuantity?: number;
    effectiveDate?: string;
  }>,
): number {
  if (!Array.isArray(prices) || prices.length === 0) return 0;
  const normalized = prices
    .map((b, i) => ({
      amount: Number(b.amount ?? b.sellingPrice ?? 0),
      remaining: Math.max(Number(b.quantity ?? 0) - Number(b.soldQuantity ?? 0), 0),
      ts: b.effectiveDate ? Date.parse(b.effectiveDate) || 0 : i,
    }))
    .filter((b) => b.amount > 0);
  if (!normalized.length) return 0;
  const available = normalized.filter((b) => b.remaining > 0);
  const pool = available.length ? available : normalized;
  switch ((strategy ?? "fifo").toLowerCase()) {
    case "latest":
    case "lifo":
      return [...pool].sort((a, b) => b.ts - a.ts)[0].amount;
    case "highest":
      return Math.max(...pool.map((b) => b.amount));
    case "lowest":
      return Math.min(...pool.map((b) => b.amount));
    case "average": {
      const totalQty = pool.reduce((s, b) => s + (b.remaining || 1), 0);
      const weighted = pool.reduce((s, b) => s + b.amount * (b.remaining || 1), 0);
      return totalQty > 0 ? Math.round(weighted / totalQty) : pool[0].amount;
    }
    default: // fifo
      return [...pool].sort((a, b) => a.ts - b.ts)[0].amount;
  }
}

export function formatWarrantyLabel(warranty: {
  warrantyLabel?: string | null;
  warrantyName?: string | null;
  warrantyDurationMonths?: number | null;
}): string | undefined {
  const rawLabel = warranty.warrantyLabel?.trim();
  if (rawLabel) return rawLabel;

  const warrantyName = warranty.warrantyName?.trim();
  const months =
    typeof warranty.warrantyDurationMonths === "number" &&
    Number.isFinite(warranty.warrantyDurationMonths) &&
    warranty.warrantyDurationMonths > 0
      ? Math.floor(warranty.warrantyDurationMonths)
      : undefined;

  if (warrantyName && months) {
    const monthsFa = `${months.toLocaleString("fa-IR")} ماهه`;
    const cleanName = warrantyName.replace(/^گارانتی\s*/u, "").trim();
    const label =
      warrantyName.includes(String(months)) ||
      warrantyName.includes(months.toLocaleString("fa-IR"))
        ? warrantyName.includes("گارانتی")
          ? warrantyName
          : `گارانتی ${warrantyName}`
        : cleanName
          ? `گارانتی ${monthsFa} ${cleanName}`
          : `گارانتی ${monthsFa}`;
    return label;
  }

  if (warrantyName) {
    return warrantyName.includes("گارانتی")
      ? warrantyName
      : `گارانتی ${warrantyName}`;
  }

  if (months) {
    return `گارانتی ${months.toLocaleString("fa-IR")} ماهه`;
  }

  return undefined;
}

function resolveProductWarranty(
  p: Record<string, any>,
  specifications: Record<string, string>,
  attributesMap: Record<string, string>,
): {
  warrantyName?: string;
  warrantyDurationMonths?: number;
  warrantyLabel?: string;
} {
  const warrantyObj =
    p.warranty && typeof p.warranty === "object"
      ? (p.warranty as Record<string, unknown>)
      : undefined;

  const rawName =
    p.warrantyName ??
    warrantyObj?.name ??
    (typeof p.warranty === "string" ? p.warranty : undefined);
  const warrantyName =
    typeof rawName === "string" && rawName.trim() !== ""
      ? rawName.trim()
      : undefined;

  const rawMonths = Number(
    p.warrantyDurationMonths ?? warrantyObj?.durationMonths ?? NaN,
  );
  const warrantyDurationMonths =
    Number.isFinite(rawMonths) && rawMonths > 0
      ? Math.floor(rawMonths)
      : undefined;

  const rawLabel =
    typeof p.warrantyLabel === "string"
      ? p.warrantyLabel
      : typeof warrantyObj?.label === "string"
        ? warrantyObj.label
        : undefined;

  const formattedLabel = formatWarrantyLabel({
    warrantyLabel: rawLabel,
    warrantyName,
    warrantyDurationMonths,
  });

  if (formattedLabel || warrantyName || warrantyDurationMonths) {
    return {
      warrantyName,
      warrantyDurationMonths,
      warrantyLabel: formattedLabel,
    };
  }

  const attrWarranty =
    attributesMap["warranty"] ??
    attributesMap["warranty_name"] ??
    attributesMap["گارانتی"] ??
    specifications["گارانتی"];
  if (typeof attrWarranty === "string" && attrWarranty.trim() !== "") {
    const trimmed = attrWarranty.trim();
    return {
      warrantyName: trimmed,
      warrantyLabel: formatWarrantyLabel({ warrantyName: trimmed }),
    };
  }

  return {};
}

export const mapApiProduct = (p: ApiProduct & Record<string, any>): Product => {
  // Backend responses vary:
  //   - legacy: imageBase64 / imageUrl / additionalImages*
  //   - current ProductController: coverImage + images[] (relative webp paths)
  const rawImages: (string | undefined)[] = [
    (p as any).coverImage,
    ...((p.images as string[] | undefined) ?? []),
    ...(p.additionalImagesBase64 ?? []),
    ...(p.additionalImageUrls ?? []),
    p.imageBase64,
    p.imageUrl,
  ];
  const seen = new Set<string>();
  const gallery = rawImages
    .filter((v): v is string => Boolean(v))
    .map((v) => toImageSrc(v, p.mimeType ?? "image/png"))
    .filter((v) => {
      if (!v || seen.has(v)) return false;
      seen.add(v);
      return true;
    });

  const image = gallery[0] ?? toImageSrc(undefined);
  const rawThumb = (p as Record<string, unknown>).thumbnailUrl;
  const thumbnailUrl =
    typeof rawThumb === "string" && rawThumb.trim()
      ? toImageSrc(rawThumb, p.mimeType ?? "image/webp", "") || undefined
      : image.includes("_thumb.")
      ? image
      : undefined;
  const additionalImages = gallery.slice(1);

  // Price: prefer explicit `price`, then strategy-aware resolution from backend `prices[]`.
  const price =
    typeof p.price === "number" && p.price > 0
      ? p.price
      : resolveFallbackPrice(p.pricingStrategy, (p as any).prices);

  const originalPrice =
    typeof p.originalPrice === "number" && p.originalPrice > price
      ? p.originalPrice
      : undefined;
  const discountPrice =
    typeof p.discountPrice === "number" && p.discountPrice > 0 && p.discountPrice < price
      ? p.discountPrice
      : undefined;
  const computedDiscountPct =
    p.discountPercentage ??
    p.discount ??
    (discountPrice && price > 0
      ? Math.round(((price - discountPrice) / price) * 100)
      : originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : undefined);

  // Category / brand — backend sends `categoryName` / `brandName`.
  const category = (p.category ?? (p as any).categoryName ?? "") as string;
  const brand = p.brand ?? (p as any).brandName;

  // Specifications & Attributes: fold in backend `attributes[]` and store-panel typed `attributeValues[]`.
  const specifications: Record<string, string> = { ...(p.specifications ?? {}) };
  const attributesMap: Record<string, string> = {};

  const attrs = (p as any).attributes;
  if (Array.isArray(attrs)) {
    attrs.forEach((a: any) => {
      const label = a?.name || a?.attributeName || a?.key;
      const key = a?.key || a?.attributeCode;
      const display = extractAttributeValueDisplay(a);
      if (label && display !== undefined) specifications[String(label)] = display;
      if (key && display !== undefined) attributesMap[String(key)] = display;
      if (label && display !== undefined) attributesMap[String(label)] = display;
    });
  } else if (attrs && typeof attrs === "object") {
    Object.entries(attrs).forEach(([k, v]) => {
      if (v != null && String(v).trim() !== "") {
        attributesMap[k] = String(v).trim();
        specifications[k] = String(v).trim();
      }
    });
  }

  const rawAttrValues = (p as any).attributeValues as ProductAttributeValue[] | undefined;
  const attributeValues: ProductAttributeValue[] | undefined =
    Array.isArray(rawAttrValues) && rawAttrValues.length > 0
      ? rawAttrValues
      : undefined;

  if (attributeValues) {
    attributeValues.forEach((a: any) => {
      const label = a?.attributeName || a?.name || a?.attributeCode || a?.key;
      const code = a?.attributeCode || a?.key;
      const display = extractAttributeValueDisplay(a);
      if (label && display !== undefined) specifications[String(label)] = display;
      if (code && display !== undefined) attributesMap[String(code)] = display;
      if (label && display !== undefined) attributesMap[String(label)] = display;
    });
  }

  const dims = (p as any).dimensions;
  if (dims) {
    const du = dims.dimensionUnit ?? dims.unit ?? "";
    if (dims.length != null && dims.length > 0)
      specifications["طول"] = `${dims.length} ${du}`.trim();
    if (dims.width != null && dims.width > 0)
      specifications["عرض"] = `${dims.width} ${du}`.trim();
    if (dims.height != null && dims.height > 0)
      specifications["ارتفاع"] = `${dims.height} ${du}`.trim();
    if (dims.weight != null && dims.weight > 0)
      specifications["وزن"] = `${dims.weight} ${dims.weightUnit ?? du}`.trim();
  }

  const supplierName = (p as any).supplierName as string | undefined;
  if (supplierName) specifications["تأمین‌کننده"] = String(supplierName);

  const warranty = resolveProductWarranty(p, specifications, attributesMap);

  const stockQuantity =
    (p as any).stockQuantity ?? (p as any).stock?.quantity ?? undefined;
  const isInStock =
    typeof p.isInStock === "boolean" ? p.isInStock : undefined;

  const variants = normalizeProductVariants((p as any).variants);
  const contentBlocks = normalizeContentBlocks((p as any).contentBlocks);
  const introSummary =
    (p as any).introSummary || contentBlocks.find((b) => b.text)?.text?.slice(0, 160);
  const hasIntroduction = Boolean((p as any).hasIntroduction || contentBlocks.length > 0);
  const pricingStrategy = (p as any).pricingStrategy as PricingStrategy | undefined;

  const isFastDelivery = Boolean(
    p.isFastDelivery ?? (p as any).isExpressDelivery ?? (p as any).fastDelivery,
  );
  const rawSellerRating = (p as any).sellerRating ?? (p as any).supplierRating;
  const sellerRating =
    typeof rawSellerRating === "number" && rawSellerRating > 0
      ? rawSellerRating
      : undefined;

  return {
    id: p.id,
    name: p.name,
    price,
    discountPrice,
    discountPercentage: computedDiscountPct,
    originalPrice,
    discount: computedDiscountPct,
    image,
    thumbnailUrl,
    additionalImages: additionalImages.length ? additionalImages : undefined,
    rating: typeof p.rating === "number" ? p.rating : 0,
    reviewCount: p.reviewCount,
    category,
    categoryId: (p as any).categoryId,
    isFavorite: p.isFavorite,
    isNew: p.isNew,
    createdAt: (p as any).createdAt ?? (p as any).createdDate ?? (p as any).creationDate,
    badge: p.badge,
    description: p.description,
    features: p.features,
    specifications:
      Object.keys(specifications).length > 0 ? specifications : undefined,
    attributes: Object.keys(attributesMap).length > 0 ? attributesMap : undefined,
    attributeValues,
    variants: variants.length > 0 ? variants : undefined,
    tags: Array.isArray((p as any).tags) ? (p as any).tags : undefined,
    brand,
    supplierName,
    warrantyName: warranty.warrantyName,
    warrantyDurationMonths: warranty.warrantyDurationMonths,
    warrantyLabel: warranty.warrantyLabel,
    stockQuantity: typeof stockQuantity === "number" ? stockQuantity : undefined,
    isInStock,
    availability: (p as any).availability,
    isFastDelivery: isFastDelivery || undefined,
    sellerRating,
    pricingStrategy,
    hasIntroduction,
    introSummary: introSummary || undefined,
    contentBlocks: contentBlocks.length > 0 ? contentBlocks : undefined,
    source: "api",
    isMock: false,
  };
};

export const mapApiHeroBanner = (b: ApiHeroBanner) => ({
  id: b.id,
  title: b.title,
  description: b.description,
  link: b.link ?? "/",
  imageUrl: toImageSrc(b.imageBase64 ?? b.imageUrl, b.mimeType ?? "image/jpeg"),
});

export const mapApiPromoBanner = (b: ApiPromoBanner) => ({
  id: b.id,
  title: b.title,
  description: b.description,
  link: b.link ?? "/",
  imageUrl: toImageSrc(b.imageBase64 ?? b.imageUrl, b.mimeType ?? "image/jpeg"),
  position: b.position,
  backgroundColor: b.backgroundColor,
});

export const mapApiCategory = (c: ApiCategory) => ({
  id: c.id,
  name: c.name,
  link: c.link ?? "/",
  imageUrl: toImageSrc(c.imageBase64 ?? c.imageUrl, c.mimeType ?? "image/png"),
  color: c.color,
});
