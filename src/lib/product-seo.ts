/**
 * Dynamic SEO helpers for products and categories.
 * Builds Persian titles, descriptions, keyword sets, and Schema.org JSON-LD
 * structured data from live API objects so every product and category page
 * ranks cleanly on Google, Torob, and Emalls.
 */
import type { Product } from '@/types/product';
import {
  buildCanonicalUrl,
  resolveAbsoluteImageUrl,
  SITE_URL,
} from '@/components/seo/SEO';
import { isProductOutOfStock } from '@/lib/category-mappers';
import { categorySeo } from '@/lib/seo-config';
import { FREE_SHIPPING_THRESHOLD_TOMAN, SHIPPING_OPTIONS } from '@/lib/shipping';

const CATEGORY_FA: Record<string, string> = {
  all: 'همه محصولات',
  offers: 'پیشنهادهای ویژه و تخفیف‌دار',
  electronics: 'کالای دیجیتال',
  fashion: 'مد و پوشاک',
  home: 'خانه و آشپزخانه',
  beauty: 'آرایشی و بهداشتی',
  skincare: 'مراقبت پوست',
  sports: 'ورزشی',
  toys: 'اسباب‌بازی',
  books: 'کتاب و لوازم التحریر',
  grocery: 'سوپرمارکت',
  coffee: 'قهوه و کافی',
  perfume: 'عطر و ادکلن',
  mobile: 'موبایل',
  laptop: 'لپ‌تاپ',
  vegetables: 'میوه و سبزیجات',
  supermarket: 'سوپرمارکت',
};

const STANDARD_SHIPPING_PRICE_TOMAN =
  SHIPPING_OPTIONS.find((o) => o.id === 'standard')?.price ?? 220_000;

export const localizeCategory = (slug?: string) =>
  slug ? CATEGORY_FA[slug.toLowerCase()] || slug : '';

/** Final selling price in Toman (considering discountPrice and originalPrice). */
export function getProductFinalPriceToman(
  product: Pick<Product, 'price' | 'discountPrice' | 'originalPrice'>,
): number {
  const baseOriginal =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price
      ? product.originalPrice
      : product.price;
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < baseOriginal;
  const finalPrice = hasDiscount ? product.discountPrice! : product.price;
  return Number.isFinite(finalPrice) ? Math.max(0, finalPrice) : 0;
}

/** Original (pre-discount) price in Toman, falling back to final price. */
export function getProductOldPriceToman(
  product: Pick<Product, 'price' | 'discountPrice' | 'originalPrice'>,
): number {
  const finalPrice = getProductFinalPriceToman(product);
  const baseOriginal =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price
      ? product.originalPrice
      : product.price;
  return Number.isFinite(baseOriginal) && baseOriginal > finalPrice
    ? baseOriginal
    : finalPrice;
}

/** Resolves real stock status across Product DTO fields (`stockQuantity`, `isInStock`, `availability`, or `stock`/`inStock`). */
export function isProductSeoInStock(
  product: Pick<Product, 'isInStock' | 'availability' | 'stockQuantity' | 'variants'> & {
    stock?: number;
    inStock?: boolean;
  },
): boolean {
  if (product.inStock === false || product.isInStock === false) return false;
  if (typeof product.stock === 'number') {
    return product.stock > 0 && product.inStock !== false;
  }
  return !isProductOutOfStock(product);
}

/** Formats product `<title>` capturing both "خرید" and "قیمت" intent. */
export function buildProductTitle(product: Pick<Product, 'name' | 'brand'>): string {
  return `خرید و قیمت ${product.name}${product.brand ? ` ${product.brand}` : ''}`;
}

/** Build a compact, keyword-rich meta description for a single product. */
export function buildProductDescription(product: Product): string {
  const cat = localizeCategory(product.category);
  const brand = product.brand ? `از برند ${product.brand} ` : '';
  const finalPriceToman = getProductFinalPriceToman(product);
  const price = finalPriceToman > 0 ? finalPriceToman.toLocaleString('fa-IR') : '';
  const priceLine = price ? `قیمت ${price} تومان.` : '';
  const rating =
    product.rating > 0 && (product.reviewCount ?? 0) > 0
      ? ` امتیاز ${product.rating.toFixed(1)} از ۵.`
      : '';
  const rawIntro = product.introSummary || product.description;
  const short = rawIntro
    ? rawIntro.replace(/\s+/g, ' ').slice(0, 90).trim()
    : `خرید ${product.name} با ضمانت اصالت و ارسال سریع در بازار آزاد.`;
  const catPart = cat ? `دسته ${cat}. ` : '';
  const base = `${short} ${brand}${catPart}${priceLine}${rating}`.trim();
  return base.slice(0, 160);
}

/** Build a rich keyword list combining name, category, brand, specs, tags. */
export function buildProductKeywords(product: Product): string[] {
  const cat = localizeCategory(product.category);
  const set = new Set<string>();
  [
    product.name,
    cat,
    product.brand,
    product.model,
    product.color,
    'خرید آنلاین',
    'قیمت',
    `خرید ${product.name}`,
    `قیمت ${product.name}`,
    product.brand ? `${product.brand} اصل` : '',
    cat ? `خرید ${cat}` : '',
  ]
    .filter(Boolean)
    .forEach((k) => set.add(String(k)));
  if (product.specs) {
    Object.values(product.specs)
      .filter((v) => typeof v === 'string' && v.length < 40)
      .slice(0, 5)
      .forEach((v) => set.add(String(v)));
  }
  if (product.specifications) {
    Object.values(product.specifications)
      .filter((v) => typeof v === 'string' && v.length < 40)
      .slice(0, 5)
      .forEach((v) => set.add(String(v)));
  }
  return Array.from(set);
}

/** Product JSON-LD schema (schema.org/Product) with IRR pricing, real stock, and GSC Offer metadata. */
export function buildProductJsonLd(
  product: Product & { stock?: number; inStock?: boolean; images?: string[] },
) {
  const cat = localizeCategory(product.category);
  const finalPriceToman = getProductFinalPriceToman(product);
  const priceIrr = Math.round(finalPriceToman * 10);
  const inStock = isProductSeoInStock(product);
  const priceValidUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const productUrl = `${SITE_URL}/product/${product.id}`;

  const rawImages = [
    product.image,
    ...(product.additionalImages ?? []),
    ...(product.images ?? []),
  ];
  const resolvedImages = rawImages
    .map((img) => resolveAbsoluteImageUrl(img))
    .filter((url): url is string => Boolean(url));
  const nonPlaceholder = resolvedImages.filter(
    (url) => !url.includes('/placeholder'),
  );
  const images = Array.from(
    new Set(nonPlaceholder.length > 0 ? nonPlaceholder : resolvedImages),
  );

  const hasValidRating =
    typeof product.rating === 'number' &&
    product.rating > 0 &&
    typeof product.reviewCount === 'number' &&
    product.reviewCount > 0;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(images.length > 0 ? { image: images } : {}),
    description: buildProductDescription(product),
    ...(cat ? { category: cat } : {}),
    sku: String(product.id),
    mpn: product.model || String(product.id),
    brand: product.brand
      ? { '@type': 'Brand', name: product.brand }
      : { '@type': 'Brand', name: 'بازار آزاد' },
    ...(hasValidRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IRR',
      price: priceIrr,
      priceValidUntil,
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: productUrl,
      seller: {
        '@type': 'Organization',
        name: product.supplierName || 'بازار آزاد (bazarAzad)',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value:
            finalPriceToman >= FREE_SHIPPING_THRESHOLD_TOMAN
              ? 0
              : Math.round(STANDARD_SHIPPING_PRICE_TOMAN * 10),
          currency: 'IRR',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'IR',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 1,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 3,
            maxValue: 7,
            unitCode: 'DAY',
          },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IR',
        returnPolicyCategory:
          'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
      },
    },
  };
}

/** Breadcrumb schema for a product page. */
export function buildBreadcrumbJsonLd(product: Product) {
  const cat = localizeCategory(product.category);
  const catPath = product.category
    ? `/category/${product.category}`
    : '/category/all';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: cat || 'محصولات',
        item: `${SITE_URL}${catPath}`,
      },
      { '@type': 'ListItem', position: 3, name: product.name },
    ],
  };
}

/** ItemList schema for a listing of products (home carousel, category, etc.). */
export function buildItemListJsonLd(
  name: string,
  products: Pick<Product, 'id' | 'name' | 'image' | 'price' | 'discountPrice'>[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 30).map((p, idx) => {
      const resolvedImage = resolveAbsoluteImageUrl(p.image);
      return {
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/product/${p.id}`,
        name: p.name,
        ...(resolvedImage ? { image: resolvedImage } : {}),
      };
    }),
  };
}

/** Aggregate keywords across a product list for a category/search page. */
export function buildListingKeywords(
  products: Product[],
  extra: string[] = [],
): string[] {
  const set = new Set<string>(extra.filter(Boolean));
  products.slice(0, 20).forEach((p) => {
    if (p.name) set.add(p.name);
    if (p.brand) set.add(p.brand);
  });
  return Array.from(set);
}

export interface CategorySeoInput {
  slug: string;
  categoryName?: string;
  products?: Product[];
  path?: string;
  ancestors?: Array<{ name: string; path: string }>;
  extraKeywords?: string[];
  descriptionOverride?: string;
}

export interface CategorySeoResult {
  title: string;
  description: string;
  path: string;
  keywords: string[];
  jsonLd: Record<string, unknown>[];
}

/**
 * Dynamic category SEO builder working for both curated routes and any
 * live category from the API. Produces title, description, keywords,
 * BreadcrumbList, CollectionPage, and ItemList JSON-LD schemas.
 */
export function buildCategorySeo({
  slug,
  categoryName,
  products = [],
  path,
  ancestors = [],
  extraKeywords = [],
  descriptionOverride,
}: CategorySeoInput): CategorySeoResult {
  const slugLower = (slug || 'all').toLowerCase();
  const preset = categorySeo[slugLower];
  const localized = localizeCategory(slugLower);
  const resolvedName =
    (categoryName && categoryName.trim()) ||
    (localized && localized !== slugLower ? localized : '') ||
    'محصولات فروشگاه';

  const title = `خرید و قیمت انواع ${resolvedName}`;

  const topBrands = Array.from(
    new Set(
      products
        .map((p) => p.brand)
        .filter((b): b is string => Boolean(b && b.trim())),
    ),
  ).slice(0, 4);
  const brandSnippet = topBrands.length
    ? ` از برندهای ${topBrands.join('، ')}`
    : '';
  const countSnippet =
    products.length > 0
      ? ` مشاهده و مقایسه ${products.length.toLocaleString('fa-IR')} کالا با`
      : ' مشاهده قیمت، مشخصات فنی،';

  const description = (
    descriptionOverride ||
    preset?.description ||
    `خرید آنلاین و بررسی قیمت انواع ${resolvedName}${brandSnippet} در بازار آزاد.${countSnippet} ضمانت اصالت کالا و ارسال سریع به سراسر ایران.`
  ).slice(0, 160);

  const canonicalPath =
    path ||
    preset?.path ||
    (slugLower === 'offers' ? '/offers' : `/category/${slug}`);
  const canonicalUrl = buildCanonicalUrl(canonicalPath);

  const keywords = buildListingKeywords(products, [
    resolvedName,
    `خرید ${resolvedName}`,
    `قیمت ${resolvedName}`,
    `انواع ${resolvedName}`,
    'خرید آنلاین',
    'فروشگاه اینترنتی بازار آزاد',
    ...(preset?.keywords ?? []),
    ...extraKeywords,
  ]);

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/` },
    ...ancestors.map((ancestor, index) => ({
      '@type': 'ListItem',
      position: index + 2,
      name: ancestor.name,
      item: buildCanonicalUrl(ancestor.path),
    })),
    {
      '@type': 'ListItem',
      position: ancestors.length + 2,
      name: resolvedName,
    },
  ];

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  const itemListId = `${canonicalUrl}#itemlist`;
  const itemListSchema = {
    ...buildItemListJsonLd(resolvedName, products),
    '@id': itemListId,
  };

  const collectionPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: canonicalUrl,
    inLanguage: 'fa-IR',
    mainEntity: { '@id': itemListId },
  };

  return {
    title,
    description,
    path: canonicalPath,
    keywords,
    jsonLd: [breadcrumbSchema, collectionPageSchema, itemListSchema],
  };
}
