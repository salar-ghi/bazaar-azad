import { migrateBrandedStorageKey } from '@/lib/branded-storage';
import {
  addBasketItem,
  clearBasket as apiClearBasket,
  fetchBasket,
  mergeBasket,
  removeBasketItem,
  updateBasketItemQuantity,
  type ApiBasket,
  type ApiBasketItem,
} from '@/lib/api';
import { toImageSrc } from '@/lib/base64';
import { assertNotMockProduct, isMockProduct } from '@/lib/mock-guard';
import type { Product } from '@/types/product';

const GUEST_BASKET_KEY = 'bazarAzad-guest-basket-id';

export interface BasketItem extends Product {
  quantity: number;
  basketItemId?: number;
  unitPrice?: number;
}

export type BasketOwner = string | number | null | undefined;

function getBrowserCryptoId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function peekGuestBasketId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    migrateBrandedStorageKey(GUEST_BASKET_KEY, window.localStorage);
    const existing = window.localStorage.getItem(GUEST_BASKET_KEY);
    return existing && existing.trim() ? existing.trim() : null;
  } catch {
    return null;
  }
}

export function clearGuestBasketId(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_BASKET_KEY);
  } catch {
    // Storage may be unavailable; ignore cleanly.
  }
}

export function getGuestBasketId(): string {
  if (typeof window === 'undefined') return 'guest-server-render';
  migrateBrandedStorageKey(GUEST_BASKET_KEY, window.localStorage);
  const existing = window.localStorage.getItem(GUEST_BASKET_KEY);
  if (existing) return existing;
  const id = `guest-${getBrowserCryptoId()}`;
  window.localStorage.setItem(GUEST_BASKET_KEY, id);
  return id;
}

export function getBasketOwnerId(userId?: BasketOwner): string {
  const normalized = userId == null ? '' : String(userId).trim();
  return normalized || getGuestBasketId();
}

function pickProductImage(item: ApiBasketItem & Record<string, any>): string {
  const product: Record<string, any> = (item.product ?? {}) as Record<string, any>;
  return toImageSrc(
    item.imageBase64 ?? item.imageUrl ?? product.coverImage ?? product.imageBase64 ?? product.imageUrl ?? product.image,
    item.mimeType ?? product.mimeType ?? 'image/png',
  );
}

export function mapApiBasketItem(item: ApiBasketItem & Record<string, any>): BasketItem {
  const product: Record<string, any> = (item.product ?? {}) as Record<string, any>;
  const unitPrice = Number(
    item.unitPrice ?? item.price ?? product.discountPrice ?? product.price ?? 0,
  );
  const rawProductPrice = Number(product.price ?? 0);
  // Trust backend strategy-resolved unitPrice when item.product.price is absent (or lower).
  const price =
    rawProductPrice > 0 && rawProductPrice >= unitPrice ? rawProductPrice : unitPrice;
  const discountPrice =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < price
      ? product.discountPrice
      : unitPrice > 0 && unitPrice < price
      ? unitPrice
      : undefined;

  const rawThumb = item.thumbnailUrl ?? product.thumbnailUrl;
  const image = pickProductImage(item);
  const thumbnailUrl =
    typeof rawThumb === 'string' && rawThumb.trim()
      ? toImageSrc(rawThumb, item.mimeType ?? product.mimeType ?? 'image/webp', '') || undefined
      : image.includes('_thumb.')
      ? image
      : undefined;

  return {
    id: Number(item.productId ?? product.id),
    basketItemId: item.id == null ? undefined : Number(item.id),
    name: String(item.productName ?? item.name ?? product.name ?? ''),
    price,
    discountPrice,
    image,
    thumbnailUrl,
    rating: Number(product.rating ?? 0),
    reviewCount: product.reviewCount,
    category: String(product.category ?? product.categoryName ?? item.category ?? ''),
    categoryId: product.categoryId,
    isFavorite: product.isFavorite,
    isNew: product.isNew,
    badge: product.badge,
    description: product.description,
    features: product.features,
    specifications: product.specifications,
    brand: product.brand ?? product.brandName,
    supplierName: product.supplierName,
    stockQuantity: product.stockQuantity ?? product.stock?.quantity,
    availability: product.availability,
    quantity: Number(item.quantity ?? 0),
    unitPrice,
    source: 'api' as const,
    isMock: false,
  };
}

export function mapApiBasket(basket: ApiBasket): BasketItem[] {
  return (basket.items ?? [])
    .map((item) => mapApiBasketItem(item))
    .filter((item) => item.id > 0 && item.quantity > 0 && !isMockProduct(item));
}

export async function loadBasket(owner: BasketOwner, signal?: AbortSignal): Promise<BasketItem[]> {
  const basket = await fetchBasket(getBasketOwnerId(owner), signal);
  return mapApiBasket(basket);
}

function extractApiBasket(res: unknown): ApiBasket | null {
  if (!res || typeof res !== 'object') return null;
  const candidate =
    'data' in res && (res as { data?: unknown }).data && typeof (res as { data?: unknown }).data === 'object'
      ? (res as { data: unknown }).data
      : res;
  if (candidate && typeof candidate === 'object' && Array.isArray((candidate as ApiBasket).items)) {
    return candidate as ApiBasket;
  }
  return null;
}

export async function addItemToBasket(owner: BasketOwner, product: Product, quantity = 1): Promise<BasketItem[]> {
  assertNotMockProduct(product);
  const ownerId = getBasketOwnerId(owner);
  const res = await addBasketItem(ownerId, { productId: product.id, quantity });
  const basket = extractApiBasket(res);
  return basket ? mapApiBasket(basket) : loadBasket(ownerId);
}

export async function setBasketItemQuantity(owner: BasketOwner, productId: number, quantity: number): Promise<BasketItem[]> {
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new Error(`Invalid product ID: ${String(productId)}`);
  }
  const ownerId = getBasketOwnerId(owner);
  const res =
    quantity <= 0
      ? await removeBasketItem(ownerId, productId)
      : await updateBasketItemQuantity(ownerId, { productId, quantity });
  const basket = extractApiBasket(res);
  return basket ? mapApiBasket(basket) : loadBasket(ownerId);
}

export async function removeItemFromBasket(owner: BasketOwner, productId: number): Promise<BasketItem[]> {
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new Error(`Invalid product ID: ${String(productId)}`);
  }
  const ownerId = getBasketOwnerId(owner);
  const res = await removeBasketItem(ownerId, productId);
  const basket = extractApiBasket(res);
  return basket ? mapApiBasket(basket) : loadBasket(ownerId);
}

export async function clearServerBasket(owner: BasketOwner): Promise<void> {
  await apiClearBasket(getBasketOwnerId(owner));
}

export async function mergeGuestBasket(
  guestId: string,
  userId: number | string,
  signal?: AbortSignal,
): Promise<BasketItem[] | null> {
  const cleanGuestId = String(guestId).trim();
  const cleanUserId = String(userId).trim();
  if (!cleanGuestId || !cleanUserId || cleanGuestId === cleanUserId) {
    return null;
  }
  const res = await mergeBasket(cleanGuestId, cleanUserId, signal);
  return isApiBasketPayload(res) ? mapApiBasket(res) : null;
}
