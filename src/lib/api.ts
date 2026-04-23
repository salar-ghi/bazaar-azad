/**
 * API client for the home page backend.
 * Endpoint: https://localhost:5000/api/Home/Index
 *
 * The backend may return images as raw base64, base64 with a data URI prefix,
 * or regular URLs. The `toImageSrc` helper in `@/lib/base64` normalizes them.
 */

export const HOME_API_URL = "https://localhost:5000/api/Home/Index";

// ---------- Response model ---------------------------------------------------

export interface ApiHeroBanner {
  id: number | string;
  title: string;
  description?: string;
  link?: string;
  // Image can be a URL or base64 (with or without data URI prefix)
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
  rating: number;
  category: string;
  isNew?: boolean;
  isFavorite?: boolean;
  // Image
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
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

// ---------- Fetcher ----------------------------------------------------------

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
