/**
 * Dynamic SEO helpers for products and product lists.
 * Builds titles, descriptions, keyword sets, and JSON-LD structured data
 * from live product objects so every page ships with rich, unique metadata
 * that search engines can index.
 */
import type { Product } from '@/types/product';

const SITE_URL = 'https://bazarazad.shop';

const CATEGORY_FA: Record<string, string> = {
  electronics: 'کالای دیجیتال',
  fashion: 'مد و پوشاک',
  home: 'خانه و آشپزخانه',
  beauty: 'آرایشی و بهداشتی',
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

export const localizeCategory = (slug?: string) =>
  slug ? CATEGORY_FA[slug.toLowerCase()] || slug : '';

/** Build a compact, keyword-rich meta description for a single product. */
export function buildProductDescription(product: Product): string {
  const cat = localizeCategory(product.category);
  const brand = product.brand ? `از برند ${product.brand} ` : '';
  const price = (product.discountPrice ?? product.price)?.toLocaleString?.('fa-IR');
  const priceLine = price ? `قیمت ${price} تومان.` : '';
  const rating =
    product.rating && product.rating > 0
      ? ` امتیاز ${product.rating.toFixed(1)} از ۵.`
      : '';
  const rawIntro = product.introSummary || product.description;
  const short = rawIntro
    ? rawIntro.replace(/\s+/g, ' ').slice(0, 90).trim()
    : `خرید ${product.name} با ضمانت اصالت و ارسال سریع در bazarAzad.`;
  const base = `${short} ${brand}دسته ${cat}. ${priceLine}${rating}`.trim();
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
  return Array.from(set);
}

/** Product JSON-LD schema (schema.org/Product). */
export function buildProductJsonLd(product: Product) {
  const cat = localizeCategory(product.category);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [product.image],
    description: buildProductDescription(product),
    category: cat,
    sku: String(product.id),
    mpn: product.model || String(product.id),
    brand: product.brand
      ? { '@type': 'Brand', name: product.brand }
      : { '@type': 'Brand', name: 'bazarAzad' },
    aggregateRating:
      product.rating && product.rating > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount ?? 12,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IRR',
      price: product.discountPrice ?? product.price,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: `${SITE_URL}/product/${product.id}`,
      seller: { '@type': 'Organization', name: 'bazarAzad' },
    },
  };
}

/** Breadcrumb schema for a product page. */
export function buildBreadcrumbJsonLd(product: Product) {
  const cat = localizeCategory(product.category);
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: cat,
        item: `${SITE_URL}/category/${product.category}`,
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
    itemListElement: products.slice(0, 30).map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}/product/${p.id}`,
      name: p.name,
      image: p.image,
    })),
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
