import type { BannerDevice, BannerImage } from "./home-banners";

// export const API_BASE_URL = "https://localhost:5000/api";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const HOME_API_URL = `${API_BASE_URL}/Home/Index`;
export const PRODUCT_API_BASE = `${API_BASE_URL}/Product`;
export const ORDER_API_BASE = `${API_BASE_URL}/Order`;
export const BASKET_API_BASE = `${API_BASE_URL}/Basket`;
export const USER_API_BASE = `${API_BASE_URL}/User`;

// ---------- Shared models ----------------------------------------------------

export interface ApiHeroBanner {
  id: number | string;
  title?: string;
  name?: string;
  altText?: string;
  description?: string;
  link?: string;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  desktopImage?: BannerImage;
  mobileImage?: BannerImage;
  desktopImageUrl?: string;
  desktopImageBase64?: string;
  desktopMimeType?: string;
  mobileImageUrl?: string;
  mobileImageBase64?: string;
  mobileMimeType?: string;
  device?: BannerDevice | "all";
  deviceType?: BannerDevice | "all";
  tag?: string;
  tags?: string[];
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
  title?: string;
  name?: string;
  altText?: string;
  description?: string;
  link?: string;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  desktopImage?: BannerImage;
  mobileImage?: BannerImage;
  desktopImageUrl?: string;
  desktopImageBase64?: string;
  desktopMimeType?: string;
  mobileImageUrl?: string;
  mobileImageBase64?: string;
  mobileMimeType?: string;
  device?: BannerDevice | "all";
  deviceType?: BannerDevice | "all";
  tag?: string;
  tags?: string[];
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
  categoryId?: number;
  brand?: string;
  description?: string;
  badge?: string;
  isNew?: boolean;
  isFavorite?: boolean;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  additionalImagesBase64?: string[];
  additionalImageUrls?: string[];
  images?: string[];
  features?: string[];
  specifications?: Record<string, string>;
}

export interface ApiProductImage {
  id: number;
  productId: number;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  isPrimary?: boolean;
  altText?: string;
}

export interface ApiProductAttribute {
  id: number;
  productId: number;
  key: string;
  /** Human readable Persian label coming from the backend */
  name?: string;
  value: string;
}

export interface ApiProductDimensions {
  id: number;
  productId: number;
  length?: number;
  width?: number;
  height?: number;
  weight?: number;
  unit?: string;
}

export interface ApiProductReview {
  id: number;
  productId: number;
  userId?: number | string;
  userName?: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface ApiProductStock {
  id: number;
  productId: number;
  quantity: number;
  warehouseId?: number;
}

export interface ApiProductVariant {
  id: number;
  productId: number;
  variantName: string;
  sku?: string;
  price?: number;
  attributes?: Record<string, string>;
}

export interface ApiProductTag {
  productId: number;
  tagId: number;
  tagName?: string;
}

export interface ApiProductUnitPrice {
  id: number;
  productId: number;
  unit: string;
  price: number;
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

export interface CategoryApiResponse {
  banner?: ApiHeroBanner;
  secondaryBanner?: ApiHeroBanner;
  promoBanners?: ApiPromoBanner[];
  categories?: ApiCategory[];
  products?: ApiProduct[];
  carousels?: ApiProductCarousel[];
}


// ---------- Basket models ----------------------------------------------------

export interface ApiBasketItem {
  id?: number;
  productId: number;
  productName?: string;
  name?: string;
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  quantity: number;
  unitPrice?: number;
  price?: number;
  product?: ApiProduct & Record<string, any>;
}

export interface ApiBasket {
  id: string;
  userId?: string;
  guestId?: string;
  ownerName?: string;
  status: string;
  adminNotes?: string;
  createdTime?: string;
  modifiedTime?: string;
  ageHours?: number;
  items: ApiBasketItem[];
  totalPrice: number;
  totalItems: number;
}

export interface BasketItemQuantityRequest {
  productId: number;
  quantity: number;
}

// ---------- Order models -----------------------------------------------------

export interface ApiOrderItem {
  id?: number;
  productId: number;
  productName?: string;
  imageBase64?: string;
  imageUrl?: string;
  quantity: number;
  price: number;
}

export interface ApiOrder {
  id: number | string;
  userId?: number | string;
  orderDate: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | string;
  totalPrice: number;
  items: ApiOrderItem[];
  shippingAddress?: string;
  paymentMethod?: string;
}

export interface ApiUserAddress {
  id?: number;
  userId?: string;
  fullName?: string;
  street?: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
  isPrimary?: boolean;
}

export interface CreateOrderRequest {
  userId?: number | string;
  items: Array<{ productId: number; quantity: number; price?: number }>;
  totalPrice?: number;
  shippingAddress?: string;
  paymentMethod?: string;
}

// ---------- Low-level fetch helper ------------------------------------------

function readStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  const authToken = window.localStorage.getItem("auth_token");
  if (authToken) {
    const expiresAt = Number(window.localStorage.getItem("auth_token_expires_at") || 0);
    if (!expiresAt || Date.now() < expiresAt) return authToken;
  }
  return window.localStorage.getItem("token");
}

async function apiFetch<T>(
  url: string,
  init?: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const token = readStoredAuthToken();

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(init?.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((init?.headers as Record<string, string>) ?? {}),
  };

  const res = await fetch(url, { ...init, headers, signal });
  if (!res.ok) {
    throw new Error(`API ${res.status} ${res.statusText} — ${url}`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

// ---------- Home / Category --------------------------------------------------

export function fetchHomeData(device?: BannerDevice, signal?: AbortSignal) {
  const url = device
    ? `${HOME_API_URL}?device=${encodeURIComponent(device)}`
    : HOME_API_URL;
  return apiFetch<HomeApiResponse>(url, undefined, signal);
}

export function fetchCategoryData(slug: string, signal?: AbortSignal) {
  const controller = slug.charAt(0).toUpperCase() + slug.slice(1);
  return apiFetch<CategoryApiResponse>(
    `${API_BASE_URL}/${controller}/Index`,
    undefined,
    signal,
  );
}

// ---------- Product ----------------------------------------------------------

export function fetchAllProducts(signal?: AbortSignal) {
  return apiFetch<ApiProduct[]>(`${PRODUCT_API_BASE}/products`, undefined, signal);
}

export function fetchProductById(id: number | string, signal?: AbortSignal) {
  return apiFetch<ApiProduct>(
    `${PRODUCT_API_BASE}/products/${id}`,
    undefined,
    signal,
  );
}

/**
 * Full product detail (`[HttpGet("products/{id}/detail")]`).
 * Returns the product together with its images, attributes, dimensions,
 * reviews, stock, variants and unit prices in a single payload.
 */
export interface ApiProductDetail extends ApiProduct {
  coverImage?: string;
  images?: string[];
  attributes?: ApiProductAttribute[];
  attributeValues?: ApiProductAttribute[];
  dimensions?: ApiProductDimensions;
  reviews?: ApiProductReview[];
  stock?: ApiProductStock;
  stockQuantity?: number;
  variants?: ApiProductVariant[];
  unitPrices?: ApiProductUnitPrice[];
  prices?: Array<{ amount?: number }>;
  supplierName?: string;
  brandName?: string;
  categoryName?: string;
  availability?: string;
}

export function fetchProductDetailById(id: number | string, signal?: AbortSignal) {
  return apiFetch<ApiProductDetail>(
    `${PRODUCT_API_BASE}/products/${id}/detail`,
    undefined,
    signal,
  );
}


export function searchProductsByName(name: string, signal?: AbortSignal) {
  const url = `${PRODUCT_API_BASE}/products/search/name?name=${encodeURIComponent(name)}`;
  return apiFetch<ApiProduct[]>(url, undefined, signal);
}

export function searchProductsByPriceRange(
  minPrice: number,
  maxPrice: number,
  signal?: AbortSignal,
) {
  const url = `${PRODUCT_API_BASE}/products/search/price?minPrice=${minPrice}&maxPrice=${maxPrice}`;
  return apiFetch<ApiProduct[]>(url, undefined, signal);
}

export function searchProductsByCategory(categoryId: number, signal?: AbortSignal) {
  const url = `${PRODUCT_API_BASE}/products/search/category?categoryId=${categoryId}`;
  return apiFetch<ApiProduct[]>(url, undefined, signal);
}

// ---------- Product sub-resources -------------------------------------------

export function fetchImagesByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductImage[]>(
    `${PRODUCT_API_BASE}/images/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchAttributesByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductAttribute[]>(
    `${PRODUCT_API_BASE}/attributes/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchDimensionsByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductDimensions | ApiProductDimensions[]>(
    `${PRODUCT_API_BASE}/dimensions/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchReviewsByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductReview[]>(
    `${PRODUCT_API_BASE}/reviews/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchStockByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductStock | ApiProductStock[]>(
    `${PRODUCT_API_BASE}/stocks/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchVariantsByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductVariant[]>(
    `${PRODUCT_API_BASE}/variants/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchTagsByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductTag[]>(
    `${PRODUCT_API_BASE}/product-tags/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

export function fetchUnitPricesByProductId(productId: number, signal?: AbortSignal) {
  return apiFetch<ApiProductUnitPrice[]>(
    `${PRODUCT_API_BASE}/unit-prices/search/product?productId=${productId}`,
    undefined,
    signal,
  );
}

// ---------- Reviews (write) --------------------------------------------------

export function postReview(
  review: Omit<ApiProductReview, "id" | "createdAt"> & { id?: number },
  signal?: AbortSignal,
) {
  return apiFetch<ApiProductReview>(
    `${PRODUCT_API_BASE}/reviews`,
    { method: "POST", body: JSON.stringify(review) },
    signal,
  );
}

// ---------- Orders -----------------------------------------------------------

export function fetchAllOrders(signal?: AbortSignal) {
  return apiFetch<ApiOrder[]>(`${ORDER_API_BASE}/orders`, undefined, signal);
}

export function fetchOrderById(id: number | string, signal?: AbortSignal) {
  return apiFetch<ApiOrder>(`${ORDER_API_BASE}/orders/${id}`, undefined, signal);
}

export function fetchOrdersByUserId(
  userId: number | string,
  signal?: AbortSignal,
) {
  // RetailEcommerce backend exposes [HttpGet("{userId}")] on OrderController
  return apiFetch<ApiOrder[]>(
    `${ORDER_API_BASE}/${encodeURIComponent(String(userId))}`,
    undefined,
    signal,
  );
}

// ---------- User Addresses ---------------------------------------------------

export function fetchUserAddresses(
  userId: string | number,
  signal?: AbortSignal,
) {
  return apiFetch<ApiUserAddress[]>(
    `${USER_API_BASE}/addresses/search/user?userId=${encodeURIComponent(String(userId))}`,
    undefined,
    signal,
  );
}

export function addUserAddress(
  address: ApiUserAddress,
  signal?: AbortSignal,
) {
  return apiFetch<ApiUserAddress>(
    `${USER_API_BASE}/addresses`,
    { method: "POST", body: JSON.stringify(address) },
    signal,
  );
}

export function updateUserAddress(
  id: number,
  address: ApiUserAddress,
  signal?: AbortSignal,
) {
  return apiFetch<void>(
    `${USER_API_BASE}/addresses/${id}`,
    { method: "PUT", body: JSON.stringify(address) },
    signal,
  );
}

export function deleteUserAddress(
  id: number,
  signal?: AbortSignal,
) {
  return apiFetch<void>(
    `${USER_API_BASE}/addresses/${id}`,
    { method: "DELETE" },
    signal,
  );
}

export function createOrder(order: CreateOrderRequest, signal?: AbortSignal) {
  return apiFetch<ApiOrder>(
    `${ORDER_API_BASE}/orders`,
    { method: "POST", body: JSON.stringify(order) },
    signal,
  );
}

export function updateOrderStatus(
  id: number,
  status: string,
  signal?: AbortSignal,
) {
  return apiFetch<ApiOrder>(
    `${ORDER_API_BASE}/orders/${id}/status`,
    { method: "PUT", body: JSON.stringify({ status }) },
    signal,
  );
}

export function cancelOrder(id: number, signal?: AbortSignal) {
  return apiFetch<void>(
    `${ORDER_API_BASE}/orders/${id}`,
    { method: "DELETE" },
    signal,
  );
}


// ---------- Basket -----------------------------------------------------------

export function fetchBasket(userId: number | string, signal?: AbortSignal) {
  return apiFetch<ApiBasket>(
    `${BASKET_API_BASE}/${encodeURIComponent(String(userId))}`,
    undefined,
    signal,
  );
}

export function addBasketItem(
  userId: number | string,
  item: BasketItemQuantityRequest,
  signal?: AbortSignal,
) {
  return apiFetch<ApiBasket | void>(
    `${BASKET_API_BASE}/${encodeURIComponent(String(userId))}/items`,
    { method: 'POST', body: JSON.stringify(item) },
    signal,
  );
}

export function updateBasketItemQuantity(
  userId: number | string,
  item: BasketItemQuantityRequest,
  signal?: AbortSignal,
) {
  return apiFetch<ApiBasket | void>(
    `${BASKET_API_BASE}/${encodeURIComponent(String(userId))}/items`,
    { method: 'PUT', body: JSON.stringify(item) },
    signal,
  );
}

export function removeBasketItem(
  userId: number | string,
  productId: number,
  signal?: AbortSignal,
) {
  return apiFetch<ApiBasket | void>(
    `${BASKET_API_BASE}/${encodeURIComponent(String(userId))}/items/${productId}`,
    { method: 'DELETE' },
    signal,
  );
}

export function clearBasket(userId: number | string, signal?: AbortSignal) {
  return apiFetch<void>(
    `${BASKET_API_BASE}/${encodeURIComponent(String(userId))}`,
    { method: 'DELETE' },
    signal,
  );
}

// ---------- Category attribute metadata (dynamic facets) --------------------

/**
 * `GET /api/Category/{slug}/attributes` — per-category filter metadata.
 * Accepts either a bare array or `{ attributes: [...] }`.
 */
export async function fetchCategoryAttributes(
  slug: string,
  signal?: AbortSignal,
): Promise<import("./filters/types").CategoryAttributeDefinition[]> {
  const raw = await apiFetch<unknown>(
    `${API_BASE_URL}/Category/${encodeURIComponent(slug)}/attributes`,
    undefined,
    signal,
  );
  const list = Array.isArray(raw)
    ? raw
    : ((raw as { attributes?: unknown[] })?.attributes ?? []);
  return list as import("./filters/types").CategoryAttributeDefinition[];
}
