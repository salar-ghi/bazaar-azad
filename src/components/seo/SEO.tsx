import React from 'react';
import { Helmet } from 'react-helmet-async';

export const SITE_URL = 'https://bazarazad.shop';
export const SITE_NAME = 'bazarAzad';
export const BRAND_NAME_FA = 'بازار آزاد';
const DEFAULT_API_ORIGIN = 'https://api.bazarazad.shop';

const TRACKING_PARAM_RE = /^(utm_|fbclid$|gclid$)/i;
const SITE_STATIC_ASSET_RE =
  /^\/(favicon\.ico|placeholder|assets\/|fonts\/|robots\.txt|sitemap\.xml)/i;
const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg|bmp|ico)(\?.*)?$/i;

function getSeoApiOrigin(): string {
  const raw =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
          ?.VITE_API_BASE_URL
      : undefined;
  if (raw) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('/')) {
      return DEFAULT_API_ORIGIN;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return DEFAULT_API_ORIGIN;
      }
      return parsed.origin;
    } catch {
      const stripped = trimmed.replace(/\/api\/?$/i, '').replace(/\/+$/, '');
      if (stripped && !/localhost|127\.0\.0\.1/i.test(stripped)) {
        return stripped;
      }
    }
  }
  return DEFAULT_API_ORIGIN;
}

/**
 * Resolves a product/category/site image value into an absolute HTTPS/HTTP URL
 * suitable for OpenGraph, Twitter Card, and Schema.org JSON-LD tags.
 * Rejects empty strings, `data:` base64 URIs, `blob:` URLs, and raw base64 blobs.
 */
export function resolveAbsoluteImageUrl(
  img?: string | null,
  apiOrigin: string = getSeoApiOrigin(),
): string | undefined {
  if (!img) return undefined;
  const trimmed = String(img).trim();
  if (!trimmed) return undefined;
  if (/^(data|blob):/i.test(trimmed)) return undefined;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }

  const normalizedApiOrigin = (apiOrigin || DEFAULT_API_ORIGIN).replace(/\/+$/, '');

  if (trimmed.startsWith('/')) {
    if (SITE_STATIC_ASSET_RE.test(trimmed)) {
      return `${SITE_URL}${trimmed}`;
    }
    return `${normalizedApiOrigin}${trimmed}`;
  }

  if (/^(favicon\.ico|placeholder\.svg)$/i.test(trimmed)) {
    return `${SITE_URL}/${trimmed}`;
  }

  if (trimmed.startsWith('images/') || IMAGE_EXT_RE.test(trimmed)) {
    return `${normalizedApiOrigin}/${trimmed}`;
  }

  return undefined;
}

/**
 * Builds a clean canonical URL on `https://bazarazad.shop`:
 * strips tracking query params (`utm_*`, `fbclid`, `gclid`), fragments,
 * and trailing slashes (except root `/`).
 */
export function buildCanonicalUrl(path: string = '/'): string {
  const raw = (path || '/').trim() || '/';
  const input = /^https?:\/\//i.test(raw)
    ? raw
    : `${SITE_URL}${raw.startsWith('/') ? raw : `/${raw}`}`;
  try {
    const parsed = new URL(input);
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (TRACKING_PARAM_RE.test(key)) {
        parsed.searchParams.delete(key);
      }
    }
    const cleanPathname =
      parsed.pathname.length > 1
        ? parsed.pathname.replace(/\/+$/, '') || '/'
        : '/';
    const search = parsed.searchParams.toString();
    return `${SITE_URL}${cleanPathname}${search ? `?${search}` : ''}`;
  } catch {
    const withoutHash = raw.split('#')[0];
    const [pathPart, queryPart] = withoutHash.split('?');
    const cleanPath =
      pathPart && pathPart.length > 1 ? pathPart.replace(/\/+$/, '') : '/';
    const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    return `${SITE_URL}${normalizedPath}${queryPart ? `?${queryPart}` : ''}`;
  }
}

export interface ProductMeta {
  id: string | number;
  name: string;
  priceToman: number;
  oldPriceToman?: number;
  inStock: boolean;
  guarantee?: string;
}

interface SEOProps {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  keywords?: string[];
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
  productMeta?: ProductMeta;
}

/**
 * Per-route SEO head tags. Sets title, description, canonical, robots,
 * OpenGraph, Twitter card, Iranian aggregator product meta tags (Torob/Emalls),
 * and optional JSON-LD structured data.
 */
const SEO: React.FC<SEOProps> = ({
  title,
  description,
  path = '/',
  image,
  type = 'website',
  keywords,
  jsonLd,
  noindex,
  productMeta,
}) => {
  const hasBrand = title.includes(BRAND_NAME_FA) || title.includes(SITE_NAME);
  const fullTitle = hasBrand ? title : `${title} | ${BRAND_NAME_FA}`;
  const url = buildCanonicalUrl(path);
  const ogImage = resolveAbsoluteImageUrl(image);
  const ogType = type === 'product' ? 'product' : type;
  const robotsContent = noindex
    ? 'noindex,nofollow'
    : 'index,follow,max-image-preview:large,max-snippet:-1';

  const schemas = Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [];

  const priceToman =
    productMeta && Number.isFinite(productMeta.priceToman)
      ? Math.max(0, productMeta.priceToman)
      : 0;
  const rawOldPrice = productMeta?.oldPriceToman ?? priceToman;
  const oldPriceToman = Number.isFinite(rawOldPrice) ? Math.max(0, rawOldPrice) : priceToman;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && keywords.length > 0 && (
        <meta name="keywords" content={keywords.join(', ')} />
      )}
      <meta name="robots" content={robotsContent} />
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={SITE_NAME} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta property="og:locale" content="fa_IR" />

      {/* Iranian Price Aggregator & Product OpenGraph Meta Tags (Torob / Emalls) */}
      {productMeta && (
        <>
          <meta name="product_id" content={String(productMeta.id)} />
          <meta name="product_name" content={productMeta.name} />
          <meta name="product_price" content={String(Math.round(priceToman))} />
          <meta name="product_old_price" content={String(Math.round(oldPriceToman))} />
          <meta
            name="availability"
            content={productMeta.inStock ? 'instock' : 'outofstock'}
          />
          {productMeta.guarantee && (
            <meta name="guarantee" content={productMeta.guarantee} />
          )}
          <meta property="product:price:amount" content={String(Math.round(priceToman * 10))} />
          <meta property="product:price:currency" content="IRR" />
          <meta
            property="product:availability"
            content={productMeta.inStock ? 'in stock' : 'out of stock'}
          />
        </>
      )}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEO;
