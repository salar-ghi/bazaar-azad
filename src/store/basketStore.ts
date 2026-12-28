import { ApiError } from '@/lib/api';
import { migrateBrandedStorageKey } from '@/lib/branded-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'sonner';
import type { Product } from '@/types/product';
import {
  addItemToBasket,
  clearGuestBasketId,
  clearServerBasket,
  getBasketOwnerId,
  loadBasket,
  mergeGuestBasket,
  removeItemFromBasket,
  setBasketItemQuantity,
  type BasketItem,
} from '@/lib/services/basketService';
import {
  calculateDiscount,
  mapBasketItemsToDiscountLines,
  type CalculateDiscountResult,
  type PromoEligibleLine,
} from '@/lib/services/promotionService';
import { useUserStore } from '@/store/userStore';
import { trackActivity } from '@/lib/activity';
import { assertNotMockProduct, filterOutMockProducts, isMockProduct } from '@/lib/mock-guard';
import { toPersistedBasketItem } from '@/lib/base64';

interface PromoState {
  appliedPromoCode: string | null;
  promoDiscountAmount: number;
  promoEligibleLines: PromoEligibleLine[];
  promoMessage: string | null;
  promoTaxAmount: number | null;
  promoVatRate: number | null;
}

const EMPTY_PROMO_STATE: PromoState = {
  appliedPromoCode: null,
  promoDiscountAmount: 0,
  promoEligibleLines: [],
  promoMessage: null,
  promoTaxAmount: null,
  promoVatRate: null,
};

export const BASKET_HYDRATE_THROTTLE_MS = 15_000;

interface BasketStore extends PromoState {
  items: BasketItem[];
  isLoading: boolean;
  isMutating: boolean;
  isMerging: boolean;
  lastHydratedOwnerId: string | null;
  lastHydratedAt: number;
  error: string | null;
  ownerId: string | null;
  promoIsValidating: boolean;
  hydrateBasket: (
    userId?: string | number | null,
    options?: { force?: boolean },
  ) => Promise<void>;
  beginGuestMerge: () => void;
  cancelGuestMerge: () => void;
  mergeGuestAndHydrate: (guestId: string, userId: string | number) => Promise<void>;
  addItem: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearBasket: () => Promise<void>;
  clearLocalBasket: () => void;
  applyPromoCode: (
    code: string,
    userId?: string | number | null,
  ) => Promise<CalculateDiscountResult>;
  revalidatePromoCode: (
    userId?: string | number | null,
    options?: { notifyOnClear?: boolean },
  ) => Promise<void>;
  clearPromoCode: () => void;
  getTotalPrice: () => number;
  getItemsCount: () => number;
}

function currentUserId() {
  const { user, isAuthenticated } = useUserStore.getState();
  return isAuthenticated ? user?.id : null;
}

function notifyPromoCleared(reason?: string | null) {
  if (typeof window === 'undefined') return;
  toast.warning('کد تخفیف حذف شد', {
    description:
      reason || 'کد تخفیف اعمال‌شده دیگر برای سبد خرید یا حساب کاربری شما معتبر نیست.',
  });
}

const PERSIAN_TEXT_RE = /[\u0600-\u06FF]/;

/** Maps backend `ApiErrorResponse` (`message`, `errorCode`, `statusCode`) to clear Persian reasons. */
export function formatBasketErrorMessage(error: unknown): string {
  const apiErr = error instanceof ApiError ? error : null;
  const errorCode = (
    apiErr?.errorCode ??
    (error && typeof error === 'object' && 'errorCode' in error
      ? String((error as { errorCode?: unknown }).errorCode ?? '')
      : '')
  ).toLowerCase();
  const statusCode =
    apiErr?.statusCode ??
    (error && typeof error === 'object' && 'statusCode' in error
      ? Number((error as { statusCode?: unknown }).statusCode)
      : undefined);
  const rawMessage = (
    apiErr?.serverMessage ??
    (error instanceof Error ? error.message : String(error ?? ''))
  ).trim();

  if (rawMessage && PERSIAN_TEXT_RE.test(rawMessage)) {
    return rawMessage;
  }

  const hay = `${errorCode} ${rawMessage}`.toLowerCase();

  if (
    hay.includes('out_of_stock') ||
    hay.includes('insufficient_stock') ||
    hay.includes('insufficient stock') ||
    hay.includes('out of stock') ||
    hay.includes('stock') ||
    hay.includes('inventory')
  ) {
    return 'موجودی این کالا در انبار کافی نیست.';
  }
  if (
    hay.includes('product_not_found') ||
    hay.includes('not_found') ||
    hay.includes('not found') ||
    statusCode === 404
  ) {
    return 'محصول مورد نظر یافت نشد یا در حال حاضر ناموجود است.';
  }
  if (
    hay.includes('unavailable') ||
    hay.includes('inactive') ||
    hay.includes('discontinued')
  ) {
    return 'این محصول در حال حاضر قابل خرید نیست.';
  }
  if (
    hay.includes('max_quantity') ||
    hay.includes('quantity_limit') ||
    hay.includes('invalid_quantity') ||
    hay.includes('quantity')
  ) {
    return 'تعداد انتخاب‌شده برای این محصول مجاز نیست.';
  }
  if (statusCode === 401 || hay.includes('unauthorized')) {
    return 'نشست کاربری شما منقضی شده است؛ لطفاً دوباره وارد شوید.';
  }
  if (statusCode === 403 || hay.includes('forbidden')) {
    return 'دسترسی به سبد خرید مجاز نیست.';
  }
  if (statusCode === 429) {
    return 'تعداد درخواست‌ها زیاد است؛ لطفاً چند لحظه دیگر تلاش کنید.';
  }
  if (typeof statusCode === 'number' && statusCode >= 500) {
    return 'خطای موقت سرور؛ لطفاً کمی بعد دوباره تلاش کنید.';
  }
  if (hay.includes('failed to fetch') || hay.includes('networkerror') || hay.includes('network')) {
    return 'ارتباط با سرور برقرار نشد؛ اتصال اینترنت خود را بررسی کنید.';
  }
  if (statusCode === 400 && rawMessage && !rawMessage.startsWith('API ')) {
    return rawMessage;
  }

  return 'امکان به‌روزرسانی سبد خرید وجود ندارد. لطفاً دوباره تلاش کنید.';
}

let promoValidationSeq = 0;
let basketMutationSeq = 0;
let activeMutations = 0;
let hydrateAbortController: AbortController | null = null;
let inflightHydratePromise: Promise<void> | null = null;
let inflightHydrateOwnerId: string | null = null;

function isAbortError(error: unknown): boolean {
  if (error instanceof DOMException) return error.name === 'AbortError';
  return Boolean(
    error &&
      typeof error === 'object' &&
      'name' in error &&
      (error as { name?: string }).name === 'AbortError',
  );
}

function abortInFlightHydration() {
  if (hydrateAbortController) {
    hydrateAbortController.abort();
    hydrateAbortController = null;
  }
  inflightHydratePromise = null;
  inflightHydrateOwnerId = null;
}

function beginMutation(): number {
  basketMutationSeq += 1;
  activeMutations += 1;
  abortInFlightHydration();
  return basketMutationSeq;
}

function endMutation() {
  activeMutations = Math.max(0, activeMutations - 1);
}

migrateBrandedStorageKey(
  'bazarAzad-basket-cache',
  typeof window === 'undefined' ? undefined : window.localStorage,
);

export const useBasketStore = create<BasketStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isMutating: false,
      isMerging: false,
      lastHydratedOwnerId: null,
      lastHydratedAt: 0,
      error: null,
      ownerId: null,
      promoIsValidating: false,
      ...EMPTY_PROMO_STATE,

      hydrateBasket: async (userId, options) => {
        const force = Boolean(options?.force);
        const resolvedUserId = userId !== undefined ? userId : currentUserId();
        const ownerId = getBasketOwnerId(resolvedUserId);

        if (!force) {
          if (activeMutations > 0 || get().isMerging) {
            return;
          }
          if (inflightHydratePromise && inflightHydrateOwnerId === ownerId) {
            return inflightHydratePromise;
          }
          if (
            get().lastHydratedOwnerId === ownerId &&
            Date.now() - get().lastHydratedAt < BASKET_HYDRATE_THROTTLE_MS
          ) {
            return;
          }
        }

        abortInFlightHydration();
        const controller = new AbortController();
        hydrateAbortController = controller;
        inflightHydrateOwnerId = ownerId;
        const startSeq = basketMutationSeq;

        set((state) => ({
          isLoading: true,
          error: null,
          ownerId,
          items: filterOutMockProducts(state.items),
        }));

        const task = (async () => {
          try {
            const items = await loadBasket(ownerId, controller.signal);
            if (
              controller.signal.aborted ||
              basketMutationSeq !== startSeq ||
              hydrateAbortController !== controller
            ) {
              return;
            }
            set({
              items,
              isLoading: false,
              ownerId,
              lastHydratedOwnerId: ownerId,
              lastHydratedAt: Date.now(),
            });
            if (get().appliedPromoCode) {
              if (items.length === 0) {
                set({ ...EMPTY_PROMO_STATE, promoIsValidating: false });
              } else {
                await get().revalidatePromoCode(resolvedUserId, { notifyOnClear: true });
              }
            }
          } catch (error) {
            if (
              controller.signal.aborted ||
              basketMutationSeq !== startSeq ||
              hydrateAbortController !== controller ||
              isAbortError(error)
            ) {
              return;
            }
            // Preserve existing local items on network/5xx errors — never wipe them to [].
            set({
              isLoading: false,
              error: error instanceof Error ? error.message : 'Basket sync failed',
            });
            // Still re-validate existing local items when user identity changes
            if (get().appliedPromoCode && get().items.length > 0) {
              await get().revalidatePromoCode(resolvedUserId, { notifyOnClear: true });
            }
          } finally {
            if (hydrateAbortController === controller) {
              hydrateAbortController = null;
              inflightHydratePromise = null;
              inflightHydrateOwnerId = null;
            }
          }
        })();

        inflightHydratePromise = task;
        return task;
      },

      beginGuestMerge: () => {
        basketMutationSeq += 1;
        abortInFlightHydration();
        set({ isMerging: true, isLoading: false, error: null });
      },

      cancelGuestMerge: () => {
        set({ isMerging: false });
      },

      mergeGuestAndHydrate: async (guestId, userId) => {
        const cleanGuestId = String(guestId).trim();
        const cleanUserId = String(userId).trim();
        if (!cleanGuestId || !cleanUserId || cleanGuestId === cleanUserId) {
          set({ isMerging: false });
          await get().hydrateBasket(cleanUserId || null, { force: true });
          return;
        }

        basketMutationSeq += 1;
        abortInFlightHydration();
        set({ isMerging: true, isLoading: true, error: null });

        try {
          await mergeGuestBasket(cleanGuestId, cleanUserId);
          clearGuestBasketId();
          set({ isMerging: false });
          await get().hydrateBasket(cleanUserId, { force: true });
        } catch (error) {
          // Keep local items and guest basket ID on merge failure so nothing is wiped.
          set({
            isMerging: false,
            isLoading: false,
            ownerId: cleanUserId,
            lastHydratedOwnerId: cleanUserId,
            lastHydratedAt: Date.now(),
            error: error instanceof Error ? error.message : 'Basket merge failed',
          });
        }
      },

      addItem: async (product: Product, quantity = 1) => {
        assertNotMockProduct(product);
        const mutationSeq = beginMutation();
        const previousItems = get().items.map((item) => ({ ...item }));
        const ownerId = getBasketOwnerId(currentUserId());
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          return {
            ownerId,
            isLoading: false,
            isMutating: true,
            error: null,
            items: existingItem
              ? state.items.map((item) =>
                  item.id === product.id
                    ? { ...item, quantity: item.quantity + quantity }
                    : item,
                )
              : [...state.items, { ...product, quantity }],
          };
        });
        try {
          const items = await addItemToBasket(ownerId, product, quantity);
          if (mutationSeq === basketMutationSeq) {
            set({
              items,
              ownerId,
              lastHydratedOwnerId: ownerId,
              lastHydratedAt: Date.now(),
            });
          }
          const unitPrice = product.discountPrice ?? product.price;
          trackActivity({
            eventType: 'add_to_cart',
            entityType: 'product',
            entityId: product.id,
            value: unitPrice,
            quantity,
            metadata: {
              category: product.category,
              brand: product.brand,
              originalPrice: product.price,
              pricingStrategy: product.pricingStrategy,
            },
          });
          if (mutationSeq === basketMutationSeq && get().appliedPromoCode) {
            void get().revalidatePromoCode(currentUserId(), { notifyOnClear: true });
          }
        } catch (error) {
          const friendlyMessage = formatBasketErrorMessage(error);
          if (mutationSeq === basketMutationSeq) {
            set({
              items: previousItems,
              error: friendlyMessage,
            });
          }
          throw error;
        } finally {
          endMutation();
          set({ isMutating: activeMutations > 0 });
        }
      },

      updateQuantity: async (productId: number, quantity: number) => {
        const previousItems = get().items.map((item) => ({ ...item }));
        const ownerId = getBasketOwnerId(currentUserId());
        const existing = previousItems.find((i) => i.id === productId);
        if (
          (existing && isMockProduct(existing)) ||
          !Number.isInteger(productId) ||
          productId <= 0
        ) {
          set({
            ownerId,
            error: null,
            items: previousItems.filter((item) => item.id !== productId && !isMockProduct(item)),
          });
          return;
        }
        const mutationSeq = beginMutation();
        set((state) => ({
          ownerId,
          isLoading: false,
          isMutating: true,
          error: null,
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== productId)
              : state.items.map((item) =>
                  item.id === productId ? { ...item, quantity } : item,
                ),
        }));
        try {
          const items = await setBasketItemQuantity(ownerId, productId, quantity);
          if (mutationSeq === basketMutationSeq) {
            set({
              items,
              ownerId,
              lastHydratedOwnerId: ownerId,
              lastHydratedAt: Date.now(),
            });
          }
          if (existing) {
            trackActivity({
              eventType: quantity <= 0 ? 'remove_from_cart' : 'update_cart_qty',
              entityType: 'product',
              entityId: productId,
              value: existing.discountPrice ?? existing.unitPrice ?? existing.price,
              quantity: Math.max(0, quantity),
              metadata: {
                previousQuantity: existing.quantity,
                category: existing.category,
              },
            });
          }
          if (mutationSeq === basketMutationSeq && get().appliedPromoCode) {
            if (items.length === 0) {
              set({ ...EMPTY_PROMO_STATE, promoIsValidating: false });
            } else {
              void get().revalidatePromoCode(currentUserId(), { notifyOnClear: true });
            }
          }
        } catch (error) {
          const friendlyMessage = formatBasketErrorMessage(error);
          if (mutationSeq === basketMutationSeq) {
            set({
              items: previousItems,
              error: friendlyMessage,
            });
          }
          throw error;
        } finally {
          endMutation();
          set({ isMutating: activeMutations > 0 });
        }
      },

      removeItem: async (productId: number) => {
        const previousItems = get().items.map((item) => ({ ...item }));
        const ownerId = getBasketOwnerId(currentUserId());
        const existing = previousItems.find((i) => i.id === productId);
        if (
          (existing && isMockProduct(existing)) ||
          !Number.isInteger(productId) ||
          productId <= 0
        ) {
          set({
            ownerId,
            error: null,
            items: previousItems.filter((item) => item.id !== productId && !isMockProduct(item)),
          });
          return;
        }
        const mutationSeq = beginMutation();
        set((state) => ({
          ownerId,
          isLoading: false,
          isMutating: true,
          error: null,
          items: state.items.filter((item) => item.id !== productId),
        }));
        try {
          const items = await removeItemFromBasket(ownerId, productId);
          if (mutationSeq === basketMutationSeq) {
            set({
              items,
              ownerId,
              lastHydratedOwnerId: ownerId,
              lastHydratedAt: Date.now(),
            });
          }
          if (existing) {
            trackActivity({
              eventType: 'remove_from_cart',
              entityType: 'product',
              entityId: productId,
              value: existing.discountPrice ?? existing.unitPrice ?? existing.price,
              quantity: existing.quantity,
              metadata: {
                category: existing.category,
                brand: existing.brand,
              },
            });
          }
          if (mutationSeq === basketMutationSeq && get().appliedPromoCode) {
            if (items.length === 0) {
              set({ ...EMPTY_PROMO_STATE, promoIsValidating: false });
            } else {
              void get().revalidatePromoCode(currentUserId(), { notifyOnClear: true });
            }
          }
        } catch (error) {
          const friendlyMessage = formatBasketErrorMessage(error);
          if (mutationSeq === basketMutationSeq) {
            set({
              items: previousItems,
              error: friendlyMessage,
            });
          }
          throw error;
        } finally {
          endMutation();
          set({ isMutating: activeMutations > 0 });
        }
      },

      clearBasket: async () => {
        const mutationSeq = beginMutation();
        const previous = get().items;
        const previousPromo: PromoState = {
          appliedPromoCode: get().appliedPromoCode,
          promoDiscountAmount: get().promoDiscountAmount,
          promoEligibleLines: get().promoEligibleLines,
          promoMessage: get().promoMessage,
          promoTaxAmount: get().promoTaxAmount,
          promoVatRate: get().promoVatRate,
        };
        const ownerId = getBasketOwnerId(currentUserId());
        promoValidationSeq += 1;
        set({
          items: [],
          isLoading: false,
          isMutating: true,
          error: null,
          ownerId,
          promoIsValidating: false,
          ...EMPTY_PROMO_STATE,
        });
        try {
          await clearServerBasket(ownerId);
          if (mutationSeq === basketMutationSeq) {
            set({
              lastHydratedOwnerId: ownerId,
              lastHydratedAt: Date.now(),
            });
          }
        } catch (error) {
          if (mutationSeq === basketMutationSeq) {
            set({
              items: previous,
              ...previousPromo,
              error: error instanceof Error ? error.message : 'Clear basket failed',
            });
          }
          throw error;
        } finally {
          endMutation();
          set({ isMutating: activeMutations > 0 });
        }
      },

      clearLocalBasket: () => {
        basketMutationSeq += 1;
        abortInFlightHydration();
        promoValidationSeq += 1;
        set({
          items: [],
          isLoading: false,
          lastHydratedOwnerId: null,
          lastHydratedAt: 0,
          error: null,
          promoIsValidating: false,
          ...EMPTY_PROMO_STATE,
        });
      },

      applyPromoCode: async (code, userId) => {
        const trimmed = code.trim();
        const resolvedUserId = userId !== undefined ? userId : currentUserId();
        const items = get().items;
        const seq = ++promoValidationSeq;

        set({ promoIsValidating: true });
        try {
          const result = await calculateDiscount({
            code: trimmed,
            userId: resolvedUserId ?? null,
            channel: 'online',
            items: mapBasketItemsToDiscountLines(items),
          });

          if (seq !== promoValidationSeq) {
            return result;
          }

          if (result.valid) {
            set({
              appliedPromoCode: result.code || trimmed,
              promoDiscountAmount: result.discountAmount,
              promoEligibleLines: result.eligibleLines,
              promoMessage: result.message,
              promoTaxAmount: result.taxAmount ?? null,
              promoVatRate: result.vatRate ?? null,
              promoIsValidating: false,
            });
          } else {
            set({ promoIsValidating: false });
          }

          trackActivity({
            eventType: 'promo_code_attempt',
            entityType: 'cart',
            value: get().getTotalPrice(),
            metadata: {
              codeLength: trimmed.length,
              applied: result.valid,
              discountAmount: result.valid ? result.discountAmount : 0,
              reasonCode: result.reasonCode,
            },
          });

          return result;
        } catch (error) {
          if (seq === promoValidationSeq) {
            set({ promoIsValidating: false });
          }
          throw error;
        }
      },

      revalidatePromoCode: async (userId, options) => {
        const activeCode = get().appliedPromoCode;
        if (!activeCode) return;

        const items = get().items;
        if (items.length === 0) {
          promoValidationSeq += 1;
          set({ ...EMPTY_PROMO_STATE, promoIsValidating: false });
          return;
        }

        const resolvedUserId = userId !== undefined ? userId : currentUserId();
        const seq = ++promoValidationSeq;
        set({ promoIsValidating: true });

        try {
          const result = await calculateDiscount({
            code: activeCode,
            userId: resolvedUserId ?? null,
            channel: 'online',
            items: mapBasketItemsToDiscountLines(items),
          });

          if (seq !== promoValidationSeq || get().appliedPromoCode !== activeCode) {
            return;
          }

          if (result.valid) {
            set({
              appliedPromoCode: result.code || activeCode,
              promoDiscountAmount: result.discountAmount,
              promoEligibleLines: result.eligibleLines,
              promoMessage: result.message,
              promoTaxAmount: result.taxAmount ?? null,
              promoVatRate: result.vatRate ?? null,
              promoIsValidating: false,
            });
          } else {
            set({ ...EMPTY_PROMO_STATE, promoIsValidating: false });
            if (options?.notifyOnClear !== false) {
              notifyPromoCleared(result.message);
            }
          }
        } catch {
          // Keep current promo state on transient network/5xx errors
          if (seq === promoValidationSeq) {
            set({ promoIsValidating: false });
          }
        }
      },

      clearPromoCode: () => {
        promoValidationSeq += 1;
        set({ ...EMPTY_PROMO_STATE, promoIsValidating: false });
      },

      getTotalPrice: () =>
        get().items.reduce((total, item) => {
          const price = item.discountPrice ?? item.unitPrice ?? item.price;
          return total + price * item.quantity;
        }, 0),

      getItemsCount: () => get().items.reduce((count, item) => count + item.quantity, 0),
    }),
    {
      name: 'bazarAzad-basket-cache',
      partialize: (state) => ({
        items: state.items.map(toPersistedBasketItem),
        ownerId: state.ownerId,
        appliedPromoCode: state.appliedPromoCode,
        promoDiscountAmount: state.promoDiscountAmount,
        promoEligibleLines: state.promoEligibleLines,
        promoMessage: state.promoMessage,
        promoTaxAmount: state.promoTaxAmount,
        promoVatRate: state.promoVatRate,
      }),
      merge: (persistedState, currentState) => {
        const incoming = (persistedState ?? {}) as Partial<BasketStore>;
        const cleanItems = filterOutMockProducts(incoming.items ?? currentState.items).map(
          toPersistedBasketItem,
        );
        const hasItems = cleanItems.length > 0;
        const appliedPromoCode =
          hasItems && typeof incoming.appliedPromoCode === 'string' && incoming.appliedPromoCode.trim()
            ? incoming.appliedPromoCode.trim()
            : null;
        const rawDiscount = Number(incoming.promoDiscountAmount ?? 0);
        return {
          ...currentState,
          ...incoming,
          items: cleanItems,
          promoIsValidating: false,
          appliedPromoCode,
          promoDiscountAmount:
            appliedPromoCode && Number.isFinite(rawDiscount) && rawDiscount > 0
              ? rawDiscount
              : 0,
          promoEligibleLines:
            appliedPromoCode && Array.isArray(incoming.promoEligibleLines)
              ? incoming.promoEligibleLines
              : [],
          promoMessage:
            appliedPromoCode && typeof incoming.promoMessage === 'string'
              ? incoming.promoMessage
              : null,
          promoTaxAmount:
            appliedPromoCode &&
            incoming.promoTaxAmount != null &&
            Number.isFinite(incoming.promoTaxAmount)
              ? incoming.promoTaxAmount
              : null,
          promoVatRate:
            appliedPromoCode &&
            incoming.promoVatRate != null &&
            Number.isFinite(incoming.promoVatRate)
              ? incoming.promoVatRate
              : null,
        };
      },
    },
  ),
);

export type { BasketItem };
