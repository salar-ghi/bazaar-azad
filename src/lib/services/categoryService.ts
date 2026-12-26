/**
 * Category data service.
 *
 * Aggregates every source the backend exposes for a category page:
 *   1. `/{Category}/Index`  — the per-category page payload (banner, products…)
 *   2. `/products/search/category?categoryId=` — when a numeric backend id is known
 *   3. `/products` — full catalog, filtered locally by category / brand keywords
 *
 * Everything is mapped through `mapApiProduct`, so all images (including
 * base64 payloads) come back already converted to renderable `src` values.
 */
import {
  fetchCategoryData,
  fetchAllCategoriesCached,
  fetchAllProducts,
  fetchProductsPage,
  findCategoryBySlug,
  searchProductsByCategory,
  type ApiProduct,
  type BackendCategory,
  type CategoryApiResponse,
  type ProductQueryParams,
} from "@/lib/api";
import { mapApiProduct } from "@/lib/category-mappers";
import { filterOutMockProducts } from "@/lib/mock-guard";
import type { Product } from "@/types/product";

export interface CategoryPageData {
  products: Product[];
  raw?: CategoryApiResponse;
  categoryName?: string;
  subCategories?: BackendCategory[];
  parentCategory?: BackendCategory;
}

/** Keywords used to recognise a category/sub-category in catalog fallbacks. */
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  electronics: [
    "electronics",
    "digital",
    "دیجیتال",
    "الکترونیک",
    "mobile",
    "موبایل",
    "laptop",
    "لپ",
    "tablet",
    "تبلت",
    "headphone",
    "هدفون",
    "watch",
    "ساعت",
    "camera",
    "دوربین",
    "console",
    "کنسول",
  ],
  digital: ["digital", "دیجیتال", "electronics", "الکترونیک"],
  mobile: ["mobile", "موبایل", "گوشی", "phone", "smartphone"],
  laptop: ["laptop", "لپ‌تاپ", "لپ تاپ", "notebook", "مک بوک", "macbook"],
  tablet: ["tablet", "تبلت", "ipad", "آیپد"],
  headphone: ["headphone", "هدفون", "ایرپاد", "airpod", "earbud", "هندزفری"],
  watch: ["watch", "ساعت", "smartwatch", "مچ‌بند"],
  smartwatch: ["smartwatch", "ساعت هوشمند", "اپل واچ", "گلکسی واچ", "watch", "مچ‌بند"],
  camera: ["camera", "دوربین"],
  console: ["console", "کنسول", "playstation", "xbox", "گیم"],
  gaming: ["gaming", "گیمینگ", "کنسول", "playstation", "xbox", "rog"],
  accessories: ["accessories", "لوازم جانبی", "شارژر", "کیبورد", "ماوس", "کابل", "پاوربانک"],
  tv: ["tv", "تلویزیون", "oled", "qled", "نمایشگر"],
  audio: ["audio", "صوتی", "اسپیکر", "ساندبار", "باند"],

  // Beauty & Skincare family
  beauty: [
    "beauty",
    "آرایشی",
    "بهداشتی",
    "زیبایی",
    "پوست",
    "سرم",
    "کرم",
    "رژ",
    "ضد آفتاب",
    "آرایش",
    "cosmetics",
    "skincare",
  ],
  skincare: ["skincare", "مراقبت پوست", "سرم", "کرم", "آبرسان", "ضد آفتاب", "تونر", "ماسک"],

  // Books & Toys
  books: ["book", "کتاب", "رمان", "لوازم التحریر", "دفتر", "خودکار"],
  toys: ["toy", "اسباب‌بازی", "اسباب بازی", "لگو", "عروسک", "بازی فکری"],
  fashion: ["fashion", "مد", "پوشاک", "لباس", "کفش", "کیف"],
  home: ["home", "خانه", "آشپزخانه", "لوازم خانگی"],

  // Coffee family
  coffee: [
    "coffee",
    "قهوه",
    "کافی",
    "اسپرسو",
    "espresso",
    "latte",
    "لاته",
    "کاپوچینو",
    "موکا",
    "دمی",
    "ترک",
    "فرنچ",
    "کلمبیا",
    "برزیل",
    "اتیوپی",
    "arabica",
    "عربیکا",
    "robusta",
    "ربوستا",
  ],
  coffee_beans: ["دانه", "beans", "bean", "دانه قهوه"],
  ground_coffee: ["آسیاب", "ground", "پودر قهوه"],
  instant_coffee: ["فوری", "instant", "نسکافه", "nescafe"],
  capsule: ["کپسول", "capsule", "nespresso", "نسپرسو"],
  equipment: ["دستگاه", "machine", "موکا پات", "فرنچ پرس", "آسیاب", "قمقمه", "کتری", "دریپر", "فیلتر"],

  // Perfume family
  perfume: ["perfume", "عطر", "ادکلن", "ادو", "fragrance", "بو", "اسانس"],
  women_perfume: ["زنانه", "women", "female"],
  men_perfume: ["مردانه", "men", "male"],
  unisex_perfume: ["یونی‌سکس", "یونیسکس", "unisex"],
  eau_de_parfum: ["ادو پرفیوم", "eau de parfum", "edp"],
  eau_de_toilette: ["ادو تویلت", "eau de toilette", "edt"],

  // Sports family
  sports: [
    "sport",
    "ورزش",
    "fitness",
    "فیتنس",
    "بدنسازی",
    "دویدن",
    "running",
    "yoga",
    "یوگا",
    "دوچرخه",
    "bike",
    "کوهنوردی",
    "سلامت",
    "health",
  ],
  fitness: ["fitness", "فیتنس", "بدنسازی", "دمبل", "هالتر", "وزنه"],
  running: ["running", "دویدن", "کفش ورزشی", "پیاده‌روی", "دوی"],
  yoga: ["yoga", "یوگا", "پیلاتس", "مت"],
  cycling: ["bike", "دوچرخه", "cycling", "رکاب"],
  outdoor: ["کوهنوردی", "outdoor", "کمپینگ", "طبیعت‌گردی", "چادر"],
  supplements: ["مکمل", "پروتئین", "supplement", "ویتامین"],

  // Supermarket & Vegetables
  supermarket: [
    "supermarket",
    "grocery",
    "سوپرمارکت",
    "خواربار",
    "مواد غذایی",
    "لبنیات",
    "شیر",
    "ماست",
    "پنیر",
  ],
  vegetables: ["vegetables", "fruit", "میوه", "سبزیجات", "سبزی", "تره‌بار"],
};

function matches(product: Product, keywords: string[]): boolean {
  const haystack = [
    product.category,
    product.brand,
    product.name,
    product.description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return keywords.some((k) => haystack.includes(k.toLowerCase()));
}

/** Filters a mapped product list down to a category/sub-category slug. */
export function filterProductsBySlug(products: Product[], slug: string): Product[] {
  if (!slug || slug === "all") return products;
  const keywords = CATEGORY_KEYWORDS[slug] ?? [slug];
  const filtered = products.filter((p) => matches(p, keywords));
  return filtered.length ? filtered : [];
}

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch {
    return fallback;
  }
}

// Short-lived in-flight & TTL cache for full-catalog fallback so concurrent or
// chained sub-category lookups never download `/api/Product/products` twice.
const CATALOG_CACHE_TTL_MS = 20 * 1000;
let cachedCatalog: { data: Product[]; expiresAt: number } | null = null;
let inflightCatalog: Promise<Product[]> | null = null;

async function getMappedCatalogCached(signal?: AbortSignal): Promise<Product[]> {
  if (cachedCatalog && Date.now() < cachedCatalog.expiresAt) {
    return cachedCatalog.data;
  }
  if (!inflightCatalog) {
    inflightCatalog = safe(fetchAllProducts(signal), [] as ApiProduct[])
      .then((all) => {
        const mapped = filterOutMockProducts((all ?? []).map((p) => mapApiProduct(p)));
        if (mapped.length > 0) {
          cachedCatalog = { data: mapped, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS };
        }
        return mapped;
      })
      .finally(() => {
        inflightCatalog = null;
      });
  }
  return inflightCatalog;
}

function collectCategoryTreeIds(
  rootId: number,
  categories: BackendCategory[],
): Set<number> {
  const ids = new Set<number>([rootId]);
  const queue = [rootId];
  while (queue.length > 0) {
    const parentId = queue.shift()!;
    for (const cat of categories) {
      if (cat.parentId === parentId && !ids.has(cat.id)) {
        ids.add(cat.id);
        queue.push(cat.id);
      }
    }
  }
  return ids;
}

/**
 * Loads all products for a category page, trying the dedicated category
 * endpoint first and falling back to the cached catalog filtered strictly by slug/hierarchy.
 */
export async function fetchCategoryProducts(
  slug: string,
  signal?: AbortSignal,
): Promise<CategoryPageData> {
  const normalizedSlug = decodeURIComponent(slug || "").trim();
  const slugLower = normalizedSlug.toLowerCase();
  const isNumericId = /^\d+$/.test(slugLower);

  // Skip per-slug `/Index` call for numeric category IDs, `"all"`, and `"offers"` to avoid guaranteed 404s.
  const shouldCallLegacyIndex =
    Boolean(slugLower) && slugLower !== "all" && slugLower !== "offers" && !isNumericId;
  const raw = shouldCallLegacyIndex
    ? await safe(
        fetchCategoryData(slug, signal),
        undefined as unknown as CategoryApiResponse,
      )
    : undefined;

  if (slugLower === "offers") {
    const mapped = await getMappedCatalogCached(signal);
    const discounted = mapped.filter((p) => {
      const hasDiscountPrice =
        typeof p.discountPrice === "number" &&
        p.discountPrice > 0 &&
        p.discountPrice < (p.originalPrice ?? p.price);
      const hasOriginalHigher =
        typeof p.originalPrice === "number" && p.originalPrice > p.price;
      const hasPct = (p.discountPercentage ?? p.discount ?? 0) > 0;
      return hasDiscountPrice || hasOriginalHigher || hasPct;
    });
    return {
      products: discounted,
      categoryName: "پیشنهادهای ویژه و تخفیف‌دار",
    };
  }

  const categories = await safe(fetchAllCategoriesCached(signal), [] as BackendCategory[]);
  const matchedCategory =
    slugLower && slugLower !== "all"
      ? findCategoryBySlug(slugLower, categories)
      : undefined;

  const subCategories = matchedCategory
    ? categories.filter((c) => c.parentId === matchedCategory.id)
    : [];
  const parentCategory = matchedCategory?.parentId
    ? categories.find((c) => c.id === matchedCategory.parentId)
    : undefined;

  const meta: Omit<CategoryPageData, "products" | "raw"> = {
    categoryName: matchedCategory?.name,
    subCategories,
    parentCategory,
  };

  const fromCategory = filterOutMockProducts(
    (raw?.products ?? []).map((p: ApiProduct) => mapApiProduct(p)),
  );
  if (fromCategory.length) return { products: fromCategory, raw, ...meta };

  // Carousels on the category payload may also hold products.
  const fromCarousels = filterOutMockProducts(
    (raw?.carousels ?? []).flatMap((c) =>
      (c.products ?? []).map((p) => mapApiProduct(p)),
    ),
  );
  if (fromCarousels.length) return { products: fromCarousels, raw, ...meta };

  const mapped = await getMappedCatalogCached(signal);
  if (!slugLower || slugLower === "all") {
    return { products: mapped, raw, ...meta };
  }

  if (matchedCategory) {
    const allowedIds = collectCategoryTreeIds(matchedCategory.id, categories);
    const byCategoryId = mapped.filter(
      (p) => p.categoryId != null && allowedIds.has(p.categoryId),
    );
    if (byCategoryId.length) return { products: byCategoryId, raw, ...meta };

    // Only attempt direct leaf lookup when the category reports products (or count is unknown).
    if (subCategories.length === 0 && matchedCategory.productCount !== 0) {
      const direct = await fetchProductsByCategoryId(matchedCategory.id, signal);
      if (direct.length) return { products: direct, raw, ...meta };
    }

    // Genuinely empty backend category — never match unrelated products by numeric ID/substring.
    return { products: [], raw, ...meta };
  }

  if (isNumericId) {
    return { products: [], raw, ...meta };
  }

  const filtered = filterProductsBySlug(mapped, slugLower);
  return { products: filtered, raw, ...meta };
}

/** Loads products of a backend category id (used for sub-categories). */
export async function fetchProductsByCategoryId(
  categoryId: number,
  signal?: AbortSignal,
): Promise<Product[]> {
  const res = await safe(
    searchProductsByCategory(categoryId, signal),
    [] as ApiProduct[],
  );
  return filterOutMockProducts((res ?? []).map((p) => mapApiProduct(p)));
}

/** Loads a sub-category (e.g. `mobile` under `electronics`). */
export async function fetchSubCategoryProducts(
  parentSlug: string,
  subSlug: string,
  signal?: AbortSignal,
): Promise<Product[]> {
  const { products, raw } = await fetchCategoryProducts(parentSlug, signal);
  const scoped = filterProductsBySlug(products, subSlug);
  if (scoped.length) return scoped;

  // If the parent had its own dedicated payload, try the sub-category endpoint.
  if (raw?.products?.length || raw?.carousels?.length) {
    const own = await fetchCategoryProducts(subSlug, signal);
    return own.products;
  }
  return [];
}

export interface CategoryProductsPageResult {
  products: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
}

/**
 * Delegates category sorting (`price_asc` / `price_desc`) and pagination
 * directly to `GET /api/Product/products?categorySlug=...&page=...&pageSize=...&sort=...`
 * so ordering uses each product's backend PricingStrategy.
 */
export async function fetchCategoryProductsPage(
  params: ProductQueryParams,
  signal?: AbortSignal,
): Promise<CategoryProductsPageResult> {
  const res = await fetchProductsPage(params, signal);
  return {
    products: res.items.map((p) => mapApiProduct(p)),
    totalCount: res.totalCount,
    page: res.page,
    pageSize: res.pageSize,
  };
}
