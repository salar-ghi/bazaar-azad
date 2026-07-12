/**
 * API client for backend endpoints.
 * Base endpoint: https://localhost:5000/api
 *
 * The backend may return images as raw base64, base64 with a data URI prefix,
 * or regular URLs. The `toImageSrc` helper in `@/lib/base64` normalizes them.
 */

export const API_BASE_URL = "https://localhost:5000/api";
export const HOME_API_URL = `${API_BASE_URL}/Home/Index`;

// ---------- Shared models ----------------------------------------------------

export interface ApiHeroBanner {
  id: number | string;
  title: string;
  description?: string;
  link?: string;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
}

export interface ApiCategory {
  id: number | string;
  name: string;
  link?: string;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  color?: string;
}

export interface ApiPromoBanner {
  id: number | string;
  title: string;
  description?: string;
  link?: string;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  position?: "left" | "right";
  backgroundColor?: string;
}

export interface ApiProduct {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  originalPrice?: number;
  discount?: number;
  rating: number;
  reviewCount?: number;
  category: string;
  brand?: string;
  description?: string;
  badge?: string;
  isNew?: boolean;
  isFavorite?: boolean;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  /** Additional gallery images, either base64 or URLs */
  additionalImagesBase64?: string[];
  additionalImageUrls?: string[];
  images?: string[];
  /** Bullet feature list */
  features?: string[];
  /** Key/value technical specification table */
  specifications?: Record<string, string>;
}

export interface ApiProductCarousel {
  id: number | string;
  title: string;
  viewAllLink: string;
  variant?: "default" | "special";
  products: ApiProduct[];
}

export interface HomeApiResponse {
  heroBanners: ApiHeroBanner[];
  categories: ApiCategory[];
  promoBanners: ApiPromoBanner[];
  productCarousels: ApiProductCarousel[];
}

/**
 * Generic shape returned by each category-level endpoint
 * (e.g. /api/Sports/Index, /api/Electronics/Index, ...).
 *
 * Every field is optional so individual category endpoints can return only
 * what they need. Pages fall back to local mock data when fields are missing.
 */
export interface CategoryApiResponse {
  banner?: ApiHeroBanner;
  secondaryBanner?: ApiHeroBanner;
  promoBanners?: ApiPromoBanner[];
  categories?: ApiCategory[];
  products?: ApiProduct[];
  carousels?: ApiProductCarousel[];
}

// ---------- Fetchers ---------------------------------------------------------

export async function fetchHomeData(
  signal?: AbortSignal,
): Promise<HomeApiResponse> {
  const res = await fetch(HOME_API_URL, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Home API request failed: ${res.status} ${res.statusText}`);
  }

  return (await res.json()) as HomeApiResponse;
}

/**
 * Fetch category data by slug. Slug is converted to PascalCase to match
 * .NET-style controller routes (e.g. "electronics" -> /api/Electronics/Index).
 */
export async function fetchCategoryData(
  slug: string,
  signal?: AbortSignal,
): Promise<CategoryApiResponse> {
  const controller = slug.charAt(0).toUpperCase() + slug.slice(1);
  const url = `${API_BASE_URL}/${controller}/Index`;

  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    throw new Error(
      `${controller} API request failed: ${res.status} ${res.statusText}`,
    );
  }

  return (await res.json()) as CategoryApiResponse;
}

/**
 * Fetch a single product (with all details: images, description, features,
 * specifications) by id. Endpoint: /api/Products/{id}.
 */
export async function fetchProductById(
  id: number | string,
  signal?: AbortSignal,
): Promise<ApiProduct> {
  const url = `${API_BASE_URL}/Products/${id}`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Product API request failed: ${res.status} ${res.statusText}`);
  }

  return (await res.json()) as ApiProduct;
}
