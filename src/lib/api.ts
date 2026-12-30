import type { BannerDevice, BannerImage } from "./home-banners";
import type { PricingStrategy, ProductContentBlock } from "@/types/product";
import { clearAuthTokens, getAuthToken } from "./auth-token";

// export const API_BASE_URL = "https://localhost:5000/api";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const HOME_API_URL = `${API_BASE_URL}/Home/Index`;
export const PRODUCT_API_BASE = `${API_BASE_URL}/Product`;
export const ORDER_API_BASE = `${API_BASE_URL}/Order`;
export const PAYMENTS_API_BASE = `${API_BASE_URL}/payments`;
export const PROMOTION_API_BASE = `${API_BASE_URL}/Promotion`;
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
  thumbnailUrl?: string;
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
  thumbnailUrl?: string;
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
  thumbnailUrl?: string;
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
  isFastDelivery?: boolean;
  isExpressDelivery?: boolean;
  fastDelivery?: boolean;
  sellerRating?: number;
  supplierRating?: number;
  imageBase64?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  mimeType?: string;
  additionalImagesBase64?: string[];
  additionalImageUrls?: string[];
  images?: string[];
  features?: string[];
  specifications?: Record<string, string>;
  attributes?: ApiProductAttribute[] | Record<string, string>;
  attributeValues?: import("@/types/product").ProductAttributeValue[];
  variants?: Array<ApiProductVariant | import("@/types/product").ProductVariant>;
  tags?: string[];
  pricingStrategy?: PricingStrategy;
  hasIntroduction?: boolean;
  introSummary?: string;
  contentBlocks?: ProductContentBlock[];
  stockQuantity?: number;
  isInStock?: boolean;
  availability?: string;
  warrantyName?: string;
  warrantyDurationMonths?: number;
  warrantyLabel?: string;
  warranty?: string | { name?: string; durationMonths?: number; label?: string };
  prices?: Array<{
    amount?: number;
    sellingPrice?: number;
    quantity?: number;
    soldQuantity?: number;
    effectiveDate?: string;
  }>;
}

export interface ApiProductImage {
  id: number;
  productId: number;
  imageBase64?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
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
  categoryTree?: BackendCategory[];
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
  thumbnailUrl?: string;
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
  status:
    | "pending"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "PendingPayment"
    | "PaymentFailed"
    | "Completed"
    | (string & {});
  totalPrice: number;
  items: ApiOrderItem[];
  shippingAddress?: string;
  paymentMethod?: string;
  paymentUrl?: string;
  authority?: string;
  refId?: string;
  expiresAt?: string;
}

export interface ApiCheckoutResponse {
  order?: ApiOrder;
  paymentUrl?: string | null;
  authority?: string | null;
  expiresAt?: string | null;
  // Also supports flat order payload returning gateway fields at top level
  id?: number | string;
  userId?: number | string;
  orderDate?: string;
  status?: string;
  totalPrice?: number;
  items?: ApiOrderItem[];
  shippingAddress?: string;
  paymentMethod?: string;
  refId?: string | null;
}

export interface ApiOrderPaymentStatus {
  orderId?: string | number;
  status?: string;
  paymentStatus?: string;
  orderStatus?: string;
  refId?: string | null;
  trackingCode?: string | null;
  authority?: string | null;
  amount?: number;
  totalPrice?: number;
  paidAt?: string | null;
  orderDate?: string | null;
  createdAt?: string | null;
  expiresAt?: string | null;
  paymentMethod?: string | null;
  reason?: string | null;
  failureReason?: string | null;
  message?: string | null;
  paymentUrl?: string | null;
}

export interface ApiRetryPaymentResponse {
  orderId?: string | number;
  paymentUrl?: string | null;
  authority?: string | null;
  expiresAt?: string | null;
  status?: string;
  message?: string;
}

export interface ApiUserAddress {
  id?: number;
  userId?: string | number;
  fullName?: string;
  recipientName?: string;
  street?: string;
  address?: string;
  city: string;
  state?: string;
  province?: string;
  zipCode?: string;
  postalCode?: string;
  country?: string;
  isPrimary?: boolean;
  isDefault?: boolean;
}

export interface ApiUserProfile {
  id?: string | number;
  username?: string;
  userName?: string;
  phoneNumber?: string;
  phone?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  family?: string;
  email?: string;
  avatar?: string;
  addresses?: ApiUserAddress[];
}

export interface ApiUpdateUserProfileRequest {
  id?: string | number;
  username?: string;
  phoneNumber?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface CreateOrderRequest {
  userId?: number | string;
  items: Array<{ productId: number; quantity: number; price?: number }>;
  totalPrice?: number;
  shippingAddress?: string;
  paymentMethod?: string;
  discountCode?: string;
}

export interface ApiCalculateDiscountItem {
  productId: number;
  quantity: number;
  unitPrice: number;
  categoryId?: number;
  brandId?: number;
  category?: string;
  brand?: string;
}

export interface ApiCalculateDiscountRequest {
  code: string;
  userId?: string | number | null;
  channel: string;
  items: ApiCalculateDiscountItem[];
  shippingCost?: number;
}

export interface ApiDiscountEligibleLine {
  productId?: number;
  discountAmount?: number;
  discount?: number;
  lineTotal?: number;
  discountName?: string;
  name?: string;
  reason?: string;
}

export interface ApiCalculateDiscountResponse {
  isValid?: boolean;
  valid?: boolean;
  applied?: boolean;
  code?: string;
  discountCode?: string;
  discountAmount?: number;
  totalDiscount?: number;
  couponDiscount?: number;
  subtotal?: number;
  productDiscountAmount?: number;
  productDiscount?: number;
  taxAmount?: number;
  vatAmount?: number;
  vatRate?: number;
  taxRate?: number;
  finalTotal?: number;
  payableAmount?: number;
  eligibleLines?: ApiDiscountEligibleLine[];
  lines?: ApiDiscountEligibleLine[];
  items?: ApiDiscountEligibleLine[];
  message?: string;
  error?: string;
  reason?: string;
  reasonCode?: string;
  errorCode?: string;
}

// ---------- Low-level fetch helper ------------------------------------------

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  error?: string;
  detail?: string;
  title?: string;
  errorCode?: string;
  code?: string;
  statusCode?: number;
  status?: number;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly errorCode?: string;
  readonly serverMessage?: string;
  readonly payload?: ApiErrorResponse;

  constructor(
    message: string,
    options: {
      statusCode: number;
      errorCode?: string;
      serverMessage?: string;
      payload?: ApiErrorResponse;
    },
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = options.statusCode;
    this.errorCode = options.errorCode;
    this.serverMessage = options.serverMessage;
    this.payload = options.payload;
  }
}

function readStoredAuthToken(): string | null {
  return getAuthToken();
}

async function parseErrorPayload(res: Response): Promise<{
  payload?: ApiErrorResponse;
  serverMessage?: string;
  errorCode?: string;
  statusCode: number;
}> {
  const text = await res.text().catch(() => "");
  let payload: ApiErrorResponse | undefined;
  if (text) {
    try {
      const parsed = JSON.parse(text) as unknown;
      if (parsed && typeof parsed === "object") {
        payload = parsed as ApiErrorResponse;
      }
    } catch {
      payload = { message: text.trim() };
    }
  }
  const serverMessage =
    [payload?.message, payload?.error, payload?.detail, payload?.title].find(
      (v): v is string => typeof v === "string" && v.trim() !== "",
    )?.trim();
  const errorCode =
    [payload?.errorCode, payload?.code].find(
      (v): v is string => typeof v === "string" && v.trim() !== "",
    )?.trim();
  const statusCode =
    typeof payload?.statusCode === "number"
      ? payload.statusCode
      : typeof payload?.status === "number"
        ? payload.status
        : res.status;

  return { payload, serverMessage, errorCode, statusCode };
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
    const { payload, serverMessage, errorCode, statusCode } = await parseErrorPayload(res);
    throw new ApiError(
      serverMessage || `API ${res.status} ${res.statusText} — ${url}`,
      { statusCode, errorCode, serverMessage, payload },
    );
  }
  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

// ---------- Home / Category --------------------------------------------------

export interface HomePrefetchHandle {
  device: BannerDevice;
  promise: Promise<HomeApiResponse>;
}

declare global {
  interface Window {
    __HOME_PREFETCH__?: HomePrefetchHandle;
  }
}

export async function fetchHomeData(
  device?: BannerDevice,
  signal?: AbortSignal,
): Promise<HomeApiResponse> {
  if (typeof window !== "undefined") {
    const prefetch = window.__HOME_PREFETCH__;
    if (prefetch && (!device || prefetch.device === device)) {
      delete window.__HOME_PREFETCH__;
      try {
        const data = await prefetch.promise;
        if (signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }
        if (data) return data;
      } catch (err) {
        if (signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
          throw err;
        }
        // Fall through to normal apiFetch on prefetch error.
      }
    }
  }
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

export type ServerProductSort = "price_asc" | "price_desc" | "newest" | "popular" | "rating";

export interface ProductQueryParams {
  categorySlug?: string;
  categoryId?: number;
  page?: number;
  pageSize?: number;
  sort?: ServerProductSort;
}

export interface PaginatedProductsResponse {
  items: ApiProduct[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export function fetchAllProducts(signal?: AbortSignal) {
  return apiFetch<ApiProduct[]>(`${PRODUCT_API_BASE}/products`, undefined, signal);
}

/**
 * Server-side filtered/sorted/paginated product query:
 * `GET /api/Product/products?categorySlug=...&page=1&pageSize=24&sort=price_asc|price_desc`
 * Uses each product's PricingStrategy on the backend and normalizes both
 * paginated `{ items, totalCount, page, pageSize }` and plain array payloads.
 */
export async function fetchProductsPage(
  params: ProductQueryParams,
  signal?: AbortSignal,
): Promise<PaginatedProductsResponse> {
  const qs = new URLSearchParams();
  if (params.categorySlug) qs.set("categorySlug", params.categorySlug);
  if (params.categoryId) qs.set("categoryId", String(params.categoryId));
  if (params.page) qs.set("page", String(params.page));
  if (params.pageSize) qs.set("pageSize", String(params.pageSize));
  if (params.sort) qs.set("sort", params.sort);

  const query = qs.toString();
  const url = query ? `${PRODUCT_API_BASE}/products?${query}` : `${PRODUCT_API_BASE}/products`;
  const raw = await apiFetch<ApiProduct[] | Partial<PaginatedProductsResponse>>(url, undefined, signal);

  if (Array.isArray(raw)) {
    return {
      items: raw,
      totalCount: raw.length,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? raw.length,
    };
  }
  const items = Array.isArray(raw?.items) ? raw.items : [];
  return {
    items,
    totalCount: typeof raw?.totalCount === "number" ? raw.totalCount : items.length,
    page: typeof raw?.page === "number" ? raw.page : (params.page ?? 1),
    pageSize: typeof raw?.pageSize === "number" ? raw.pageSize : (params.pageSize ?? items.length),
  };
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
  attributeValues?: import("@/types/product").ProductAttributeValue[];
  dimensions?: ApiProductDimensions;
  reviews?: ApiProductReview[];
  stock?: ApiProductStock;
  stockQuantity?: number;
  variants?: Array<ApiProductVariant | import("@/types/product").ProductVariant>;
  unitPrices?: ApiProductUnitPrice[];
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


export interface GlobalSearchCategory {
  id: number | string;
  name: string;
  slug?: string;
  link?: string;
  productCount?: number;
}

export interface GlobalSearchBanner {
  id: number | string;
  title?: string;
  name?: string;
  altText?: string;
  link?: string;
  imageUrl?: string;
  imageBase64?: string;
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

export interface GlobalSearchApiResponse {
  products: ApiProduct[];
  categories: GlobalSearchCategory[];
  banners: GlobalSearchBanner[];
  totalCount?: number;
}

/**
 * Unified global search endpoint (`GET /api/Products/global-search?q=...&limit=8`).
 * Searches products (name, brand, category, attributes), categories, and banners.
 */
export async function fetchGlobalSearch(
  query: string,
  limit = 8,
  signal?: AbortSignal,
): Promise<GlobalSearchApiResponse> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { products: [], categories: [], banners: [], totalCount: 0 };
  }
  const qs = new URLSearchParams({ q: trimmed, limit: String(limit) });
  const url = `${API_BASE_URL}/Products/global-search?${qs.toString()}`;

  try {
    const raw = await apiFetch<unknown>(url, undefined, signal);
    const unwrapped = unwrapApiData(raw as Record<string, unknown>) as Record<string, unknown> | unknown[];
    if (Array.isArray(unwrapped)) {
      return {
        products: unwrapped as ApiProduct[],
        categories: [],
        banners: [],
        totalCount: unwrapped.length,
      };
    }
    const obj = (unwrapped && typeof unwrapped === "object" ? unwrapped : {}) as Record<string, unknown>;
    const products = Array.isArray(obj.products)
      ? (obj.products as ApiProduct[])
      : Array.isArray(obj.items)
        ? (obj.items as ApiProduct[])
        : [];
    const categories = Array.isArray(obj.categories)
      ? (obj.categories as GlobalSearchCategory[])
      : [];
    const banners = Array.isArray(obj.banners)
      ? (obj.banners as GlobalSearchBanner[])
      : [];
    const totalCount =
      typeof obj.totalCount === "number" ? obj.totalCount : products.length;

    return { products, categories, banners, totalCount };
  } catch (error) {
    if (
      signal?.aborted ||
      (error instanceof DOMException && error.name === "AbortError")
    ) {
      throw error;
    }
    // Graceful fallback if `/api/Products/global-search` is not deployed on a legacy backend instance.
    if (error instanceof ApiError && (error.statusCode === 404 || error.statusCode === 405)) {
      const products = await searchProductsByName(trimmed, signal).catch(() => [] as ApiProduct[]);
      return {
        products: Array.isArray(products) ? products.slice(0, limit) : [],
        categories: [],
        banners: [],
        totalCount: Array.isArray(products) ? products.length : 0,
      };
    }
    throw error;
  }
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

export function fetchProductContentBlocks(
  productId: number | string,
  signal?: AbortSignal,
) {
  return apiFetch<ProductContentBlock[]>(
    `${PRODUCT_API_BASE}/products/${productId}/content-blocks`,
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

// ---------- User Profile & Addresses -----------------------------------------

function unwrapApiData<T>(payload: T | { data?: T }): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    (payload as { data?: T }).data !== undefined
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function fetchUserProfile(
  _userId?: string | number,
  signal?: AbortSignal,
): Promise<ApiUserProfile> {
  if (!readStoredAuthToken()) {
    throw new ApiError("Authentication required", {
      statusCode: 401,
      errorCode: "NO_VALID_TOKEN",
    });
  }
  try {
    const raw = await apiFetch<ApiUserProfile | { data?: ApiUserProfile }>(
      `${USER_API_BASE}/profile`,
      undefined,
      signal,
    );
    return unwrapApiData(raw);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      clearAuthTokens();
    }
    throw err;
  }
}

export async function updateUserProfile(
  userId: string | number,
  profile: ApiUpdateUserProfileRequest,
  signal?: AbortSignal,
): Promise<ApiUserProfile | void> {
  if (!readStoredAuthToken()) {
    throw new ApiError("Authentication required", {
      statusCode: 401,
      errorCode: "NO_VALID_TOKEN",
    });
  }
  const body = JSON.stringify({
    id: userId,
    firstName: profile.firstName ?? profile.name,
    name: profile.name ?? profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phoneNumber: profile.phoneNumber,
    username: profile.username,
  });
  const raw = await apiFetch<ApiUserProfile | { data?: ApiUserProfile } | void>(
    `${USER_API_BASE}/profile`,
    { method: "PUT", body },
    signal,
  );
  return raw ? unwrapApiData(raw) : undefined;
}

export async function fetchUserAddresses(
  userId: string | number,
  signal?: AbortSignal,
): Promise<ApiUserAddress[]> {
  if (!readStoredAuthToken()) {
    throw new ApiError("Authentication required", {
      statusCode: 401,
      errorCode: "NO_VALID_TOKEN",
    });
  }
  try {
    const raw = await apiFetch<ApiUserAddress[] | { data?: ApiUserAddress[] }>(
      `${USER_API_BASE}/addresses/search/user?userId=${encodeURIComponent(String(userId))}`,
      undefined,
      signal,
    );
    const unwrapped = unwrapApiData(raw);
    return Array.isArray(unwrapped) ? unwrapped : [];
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      clearAuthTokens();
    }
    throw err;
  }
}

export async function addUserAddress(
  address: ApiUserAddress,
  signal?: AbortSignal,
): Promise<ApiUserAddress> {
  const raw = await apiFetch<ApiUserAddress | { data?: ApiUserAddress }>(
    `${USER_API_BASE}/addresses`,
    { method: "POST", body: JSON.stringify(address) },
    signal,
  );
  return unwrapApiData(raw);
}

export function updateUserAddress(
  id: number,
  address: ApiUserAddress,
  signal?: AbortSignal,
) {
  return apiFetch<void>(
    `${USER_API_BASE}/addresses/${id}`,
    { method: "PUT", body: JSON.stringify({ ...address, id }) },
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

export async function postCalculateDiscount(
  payload: ApiCalculateDiscountRequest,
  signal?: AbortSignal,
): Promise<{
  ok: boolean;
  status: number;
  data: ApiCalculateDiscountResponse;
}> {
  const token = readStoredAuthToken();
  const url = `${PROMOTION_API_BASE}/discounts/calculate`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (res.status >= 500) {
    throw new Error(`API ${res.status} ${res.statusText} — ${url}`);
  }

  let raw: unknown = {};
  const text = await res.text().catch(() => "");
  if (text) {
    try {
      raw = JSON.parse(text);
    } catch {
      raw = { message: text };
    }
  }

  const unwrapped = unwrapApiData(
    (raw && typeof raw === "object" ? raw : {}) as
      | ApiCalculateDiscountResponse
      | { data?: ApiCalculateDiscountResponse },
  );

  // Preserve envelope-level message/error/code if unwrapped inner data lacks them
  const envelope = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const data: ApiCalculateDiscountResponse = {
    ...unwrapped,
    message:
      unwrapped.message ??
      (typeof envelope.message === "string" ? envelope.message : undefined),
    error:
      unwrapped.error ??
      (typeof envelope.error === "string" ? envelope.error : undefined),
    reason:
      unwrapped.reason ??
      (typeof envelope.reason === "string" ? envelope.reason : undefined),
    reasonCode:
      unwrapped.reasonCode ??
      unwrapped.errorCode ??
      (typeof envelope.reasonCode === "string" ? envelope.reasonCode : undefined) ??
      (typeof envelope.errorCode === "string" ? envelope.errorCode : undefined),
  };

  return { ok: res.ok, status: res.status, data };
}

export async function createOrder(
  order: CreateOrderRequest,
  signal?: AbortSignal,
): Promise<ApiCheckoutResponse> {
  const raw = await apiFetch<ApiCheckoutResponse | { data?: ApiCheckoutResponse }>(
    `${ORDER_API_BASE}/orders`,
    { method: "POST", body: JSON.stringify(order) },
    signal,
  );
  return unwrapApiData(raw);
}

export async function fetchOrderPaymentStatus(
  orderId: string | number,
  signal?: AbortSignal,
): Promise<ApiOrderPaymentStatus> {
  const raw = await apiFetch<
    ApiOrderPaymentStatus | { data?: ApiOrderPaymentStatus }
  >(
    `${PAYMENTS_API_BASE}/orders/${encodeURIComponent(String(orderId))}/status`,
    undefined,
    signal,
  );
  return unwrapApiData(raw);
}

export async function postRetryOrderPayment(
  orderId: string | number,
  signal?: AbortSignal,
): Promise<ApiRetryPaymentResponse> {
  const raw = await apiFetch<
    ApiRetryPaymentResponse | { data?: ApiRetryPaymentResponse }
  >(
    `${PAYMENTS_API_BASE}/orders/${encodeURIComponent(String(orderId))}/retry`,
    { method: "POST" },
    signal,
  );
  return unwrapApiData(raw);
}

export function updateOrderStatus(
  id: string | number,
  status: string,
  signal?: AbortSignal,
) {
  return apiFetch<ApiOrder>(
    `${ORDER_API_BASE}/orders/${encodeURIComponent(String(id))}/status`,
    { method: "PUT", body: JSON.stringify({ status }) },
    signal,
  );
}

export function cancelOrder(id: string | number, signal?: AbortSignal) {
  return apiFetch<void>(
    `${ORDER_API_BASE}/orders/${encodeURIComponent(String(id))}`,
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

export interface MergeBasketRequest {
  guestId: string;
  userId: string;
}

export function mergeBasket(
  guestId: string,
  userId: number | string,
  signal?: AbortSignal,
) {
  return apiFetch<ApiBasket | void>(
    `${BASKET_API_BASE}/merge`,
    {
      method: 'POST',
      body: JSON.stringify({
        guestId: String(guestId).trim(),
        userId: String(userId).trim(),
      } satisfies MergeBasketRequest),
    },
    signal,
  );
}

// ---------- Category attribute metadata (store-panel EAV + fallback) --------

export interface BackendCategory {
  id: number;
  name: string;
  description?: string;
  parentId?: number | null;
  parentName?: string | null;
  image?: string | null;
  slug?: string;
  productCount?: number;
  totalProductCount?: number;
  children?: BackendCategory[];
}

export interface BackendAttributeOption {
  id?: number;
  attributeDefinitionId?: number;
  value: string;
  label?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface BackendAttributeDefinition {
  id: number;
  code: string;
  name: string;
  dataType: import("@/types/product").AttributeDataType;
  unit?: string;
  isFilterable: boolean;
  isSearchable?: boolean;
  isComparable?: boolean;
  isRequired?: boolean;
  isVariantAttribute?: boolean;
  sortOrder?: number;
  minValue?: number;
  maxValue?: number;
  options?: BackendAttributeOption[];
}

export interface BackendCategoryAttributeAssignment {
  id: number;
  categoryId: number;
  attributeDefinitionId: number;
  attributeDefinition?: BackendAttributeDefinition;
  isRequired?: boolean;
  sortOrder?: number;
  isVisibleOnProductPage?: boolean;
  isFilterable?: boolean;
}

/** `GET /api/Category/tree` — nested category hierarchy when supported by backend. */
export function fetchCategoryTree(signal?: AbortSignal) {
  return apiFetch<unknown>(`${API_BASE_URL}/Category/tree`, undefined, signal);
}

/** `GET /api/Category/categories` — full category hierarchy from store-panel backend. */
export function fetchAllCategories(signal?: AbortSignal) {
  return apiFetch<BackendCategory[]>(`${API_BASE_URL}/Category/categories`, undefined, signal);
}

const CATEGORIES_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedCategories: { data: BackendCategory[]; expiresAt: number } | null = null;
let inflightCategories: Promise<BackendCategory[]> | null = null;

export async function fetchAllCategoriesCached(signal?: AbortSignal): Promise<BackendCategory[]> {
  if (cachedCategories && Date.now() < cachedCategories.expiresAt) {
    return cachedCategories.data;
  }
  if (!inflightCategories) {
    inflightCategories = fetchAllCategories(signal)
      .then((list) => {
        const safeList = Array.isArray(list) ? list : [];
        if (safeList.length > 0) {
          cachedCategories = {
            data: safeList,
            expiresAt: Date.now() + CATEGORIES_CACHE_TTL_MS,
          };
        }
        return safeList;
      })
      .catch(() => [] as BackendCategory[])
      .finally(() => {
        inflightCategories = null;
      });
  }
  return inflightCategories;
}

/** `GET /api/Product/products/{productId}/attribute-values` — store-panel typed EAV values. */
export function fetchProductAttributeValues(
  productId: number,
  signal?: AbortSignal,
) {
  return apiFetch<import("@/types/product").ProductAttributeValue[]>(
    `${PRODUCT_API_BASE}/products/${productId}/attribute-values`,
    undefined,
    signal,
  );
}

/** `GET /api/Category/categories/{categoryId}/attributes` — store-panel EAV assignments. */
export function fetchCategoryAttributeAssignments(
  categoryId: number,
  signal?: AbortSignal,
) {
  return apiFetch<BackendCategoryAttributeAssignment[]>(
    `${API_BASE_URL}/Category/categories/${categoryId}/attributes`,
    undefined,
    signal,
  );
}

const SLUG_CATEGORY_ALIASES: Record<string, string[]> = {
  electronics: ["electronics", "digital", "کالای دیجیتال", "الکترونیک", "دیجیتال"],
  digital: ["digital", "electronics", "کالای دیجیتال", "دیجیتال"],
  mobile: ["mobile", "smartphone", "موبایل", "گوشی موبایل", "گوشی"],
  laptop: ["laptop", "notebook", "لپ‌تاپ", "لپ تاپ", "نوت‌بوک"],
  tablet: ["tablet", "تبلت"],
  perfume: ["perfume", "fragrance", "عطر و ادکلن", "عطر", "ادکلن"],
  beauty: ["beauty", "cosmetics", "آرایشی و بهداشتی", "آرایشی", "بهداشتی", "زیبایی"],
  skincare: ["skincare", "مراقبت پوست", "پوست"],
  coffee: ["coffee", "قهوه", "قهوه و نوشیدنی", "قهوه و کافی", "کافی"],
  sports: ["sports", "sport", "لوازم ورزشی", "ورزشی", "ورزش و سلامت"],
  books: ["books", "کتاب", "کتاب و لوازم التحریر"],
  toys: ["toys", "اسباب‌بازی", "اسباب بازی"],
  supermarket: ["supermarket", "سوپرمارکت", "خواربار"],
  vegetables: ["vegetables", "میوه و سبزیجات", "سبزیجات"],
};

function mapDataTypeToInputType(
  dataType?: import("@/types/product").AttributeDataType | string,
): import("./filters/types").AttributeInputType {
  switch (dataType) {
    case "Integer":
    case "Decimal":
    case "range":
      return "range";
    case "Boolean":
    case "boolean":
      return "boolean";
    case "Select":
    case "select":
      return "select";
    case "MultiSelect":
    case "multiselect":
    case "String":
    case "Date":
    default:
      return "multiselect";
  }
}

export function normalizeCategoryAttributeRecord(
  raw: any,
  inheritedFrom?: { id: number; name: string },
): import("./filters/types").CategoryAttributeDefinition | null {
  if (!raw) return null;

  // Store-panel join entity: { attributeDefinitionId, attributeDefinition: { id, code, name, dataType, ... }, ... }
  if (raw.attributeDefinition) {
    const def = raw.attributeDefinition as BackendAttributeDefinition;
    const key = def.code || `attr_${def.id}`;
    const isFilterable =
      raw.isFilterable !== undefined ? Boolean(raw.isFilterable) : def.isFilterable !== false;
    const activeOptions = (def.options ?? [])
      .filter((o) => o && o.isActive !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((o, idx) => ({
        id: o.id,
        value: o.id != null ? String(o.id) : String(o.value),
        label: o.label || o.value,
        displayOrder: o.sortOrder ?? idx,
      }));

    return {
      id: raw.id ?? def.id,
      attributeDefinitionId: raw.attributeDefinitionId ?? def.id,
      key,
      name: def.name,
      type: mapDataTypeToInputType(def.dataType),
      dataType: def.dataType,
      isFilterable,
      isSearchable: def.isSearchable ?? true,
      isVariant: Boolean(def.isVariantAttribute),
      source: "category-attribute",
      inheritedFrom,
      isRequired: raw.isRequired ?? def.isRequired,
      displayOrder: raw.sortOrder ?? def.sortOrder ?? 0,
      unit: def.unit,
      min: def.minValue,
      max: def.maxValue,
      options: activeOptions.length ? activeOptions : undefined,
    };
  }

  // Flat AttributeDefinition or legacy CategoryAttributeDefinition
  const key = raw.key || raw.code || (raw.id != null ? `attr_${raw.id}` : "");
  const name = raw.name || raw.label || key;
  if (!key || !name) return null;

  const activeOptions = Array.isArray(raw.options)
    ? raw.options
        .filter((o: any) => o && o.isActive !== false)
        .map((o: any, idx: number) =>
          typeof o === "string"
            ? { value: o, label: o, displayOrder: idx }
            : {
                id: o.id,
                value: o.id != null && raw.dataType ? String(o.id) : String(o.value ?? o.id ?? ""),
                label: o.label || o.value,
                displayOrder: o.displayOrder ?? o.sortOrder ?? idx,
              },
        )
        .filter((o: any) => o.value !== "")
    : undefined;

  return {
    id: raw.id,
    attributeDefinitionId: raw.attributeDefinitionId ?? (typeof raw.id === "number" ? raw.id : undefined),
    key: String(key),
    name: String(name),
    type: mapDataTypeToInputType(raw.type ?? raw.dataType),
    dataType: raw.dataType,
    isFilterable: raw.isFilterable !== false,
    isSearchable: raw.isSearchable ?? true,
    isVariant: Boolean(raw.isVariant ?? raw.isVariantAttribute),
    source: "category-attribute",
    inheritedFrom,
    isRequired: raw.isRequired,
    displayOrder: raw.displayOrder ?? raw.sortOrder ?? 0,
    unit: raw.unit,
    min: raw.min ?? raw.minValue,
    max: raw.max ?? raw.maxValue,
    collapsed: raw.collapsed,
    options: activeOptions?.length ? activeOptions : undefined,
  };
}

/** Matches a storefront slug (e.g. "mobile", "perfume", "12") against backend categories. */
export function findCategoryBySlug(
  slug: string,
  categories: BackendCategory[],
  preferredCategoryId?: number,
): BackendCategory | undefined {
  if (preferredCategoryId && preferredCategoryId > 0) {
    const exact = categories.find((c) => c.id === preferredCategoryId);
    if (exact) return exact;
  }
  const clean = decodeURIComponent(slug || "").trim().toLowerCase();
  if (!clean) return undefined;
  if (/^\d+$/.test(clean)) {
    const byNum = categories.find((c) => c.id === Number(clean));
    if (byNum) return byNum;
  }

  const aliases = SLUG_CATEGORY_ALIASES[clean] ?? [clean];
  // 1. Exact name / slug match
  for (const alias of aliases) {
    const a = alias.toLowerCase();
    const hit = categories.find(
      (c) =>
        c.slug?.toLowerCase() === a ||
        c.name.trim().toLowerCase() === a,
    );
    if (hit) return hit;
  }
  // 2. Substring match
  for (const alias of aliases) {
    const a = alias.toLowerCase();
    const hit = categories.find((c) => c.name.toLowerCase().includes(a));
    if (hit) return hit;
  }
  return undefined;
}

/**
 * Resolves all dynamic attribute definitions for a category slug.
 *
 * Strategy (100% compatible with store-panel):
 *   1. Match categoryId (from products or `GET /api/Category/categories`), walk
 *      its `parentId` ancestor chain (root → parent → child, child overrides parent),
 *      and load `GET /api/Category/categories/{id}/attributes` for each ancestor.
 *   2. Fallback to `GET /api/Category/{slug}/attributes` if the category hierarchy
 *      endpoint isn't reachable or returns no assignments.
 */
export async function fetchCategoryAttributes(
  slug: string,
  signal?: AbortSignal,
  preferredCategoryId?: number,
): Promise<import("./filters/types").CategoryAttributeDefinition[]> {
  // Primary path: store-panel hierarchical EAV category attributes
  try {
    const categories = await fetchAllCategoriesCached(signal);
    const matched = findCategoryBySlug(slug, categories, preferredCategoryId);
    const targetId = matched?.id ?? preferredCategoryId;

    if (targetId && targetId > 0) {
      const byId = new Map(categories.map((c) => [c.id, c]));
      const chain: BackendCategory[] = [];
      let current = byId.get(targetId);
      const guard = new Set<number>();
      while (current && !guard.has(current.id)) {
        guard.add(current.id);
        chain.unshift(current);
        current = current.parentId ? byId.get(current.parentId) : undefined;
      }
      if (chain.length === 0) {
        chain.push({ id: targetId, name: slug });
      }

      const chainResults = await Promise.all(
        chain.map(async (cat) => {
          try {
            const rows = await fetchCategoryAttributeAssignments(cat.id, signal);
            return { cat, rows: Array.isArray(rows) ? rows : [] };
          } catch {
            return { cat, rows: [] as BackendCategoryAttributeAssignment[] };
          }
        }),
      );

      const merged = new Map<string, import("./filters/types").CategoryAttributeDefinition>();
      for (const { cat, rows } of chainResults) {
        for (const row of rows) {
          const inheritedFrom =
            cat.id === targetId ? undefined : { id: cat.id, name: cat.name };
          const normalized = normalizeCategoryAttributeRecord(row, inheritedFrom);
          if (!normalized) continue;
          const mapKey = String(normalized.attributeDefinitionId ?? normalized.key);
          merged.set(mapKey, normalized);
        }
      }

      if (merged.size > 0) {
        return Array.from(merged.values()).sort(
          (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
        );
      }
    }
  } catch {
    // Fall through to legacy slug endpoint
  }

  // Fallback path: legacy `GET /api/Category/{slug}/attributes`
  try {
    const raw = await apiFetch<unknown>(
      `${API_BASE_URL}/Category/${encodeURIComponent(slug)}/attributes`,
      undefined,
      signal,
    );
    const list = Array.isArray(raw)
      ? raw
      : ((raw as { attributes?: unknown[] })?.attributes ?? []);
    return list
      .map((item) => normalizeCategoryAttributeRecord(item))
      .filter(
        (d): d is import("./filters/types").CategoryAttributeDefinition => Boolean(d),
      )
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch {
    return [];
  }
}
