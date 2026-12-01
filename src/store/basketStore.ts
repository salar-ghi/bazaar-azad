import { migrateBrandedStorageKey } from '@/lib/branded-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types/product';
import {
  addItemToBasket,
  clearServerBasket,
  getBasketOwnerId,
  loadBasket,
  removeItemFromBasket,
  setBasketItemQuantity,
  type BasketItem,
} from '@/lib/services/basketService';
import { useUserStore } from '@/store/userStore';
import { trackActivity } from '@/lib/activity';

interface BasketStore {
  items: BasketItem[];
  isLoading: boolean;
  error: string | null;
  ownerId: string | null;
  hydrateBasket: (userId?: string | number | null) => Promise<void>;
  addItem: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearBasket: () => Promise<void>;
  getTotalPrice: () => number;
  getItemsCount: () => number;
}

function currentUserId() {
  const { user, isAuthenticated } = useUserStore.getState();
  return isAuthenticated ? user?.id : null;
}

migrateBrandedStorageKey('bazarAzad-basket-cache', typeof window === 'undefined' ? undefined : window.localStorage);

export const useBasketStore = create<BasketStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      error: null,
      ownerId: null,

      hydrateBasket: async (userId) => {
        const ownerId = getBasketOwnerId(userId ?? currentUserId());
        set({ isLoading: true, error: null, ownerId });
        try {
          const items = await loadBasket(ownerId);
          set({ items, isLoading: false, ownerId });
        } catch (error) {
          set({ isLoading: false, error: error instanceof Error ? error.message : 'Basket sync failed' });
        }
      },

      addItem: async (product: Product, quantity = 1) => {
        const previous = get().items;
        const ownerId = getBasketOwnerId(currentUserId());
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          return {
            ownerId,
            error: null,
            items: existingItem
              ? state.items.map((item) =>
                  item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
                )
              : [...state.items, { ...product, quantity }],
          };
        });
        try {
          const items = await addItemToBasket(ownerId, product, quantity);
          set({ items, ownerId });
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
        } catch (error) {
          set({ items: previous, error: error instanceof Error ? error.message : 'Add to basket failed' });
          throw error;
        }
      },

      updateQuantity: async (productId: number, quantity: number) => {
        const previous = get().items;
        const ownerId = getBasketOwnerId(currentUserId());
        set((state) => ({
          ownerId,
          error: null,
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== productId)
              : state.items.map((item) => (item.id === productId ? { ...item, quantity } : item)),
        }));
        try {
          const existing = previous.find((i) => i.id === productId);
          const items = await setBasketItemQuantity(ownerId, productId, quantity);
          set({ items, ownerId });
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
        } catch (error) {
          set({ items: previous, error: error instanceof Error ? error.message : 'Update basket failed' });
          throw error;
        }
      },

      removeItem: async (productId: number) => {
        const previous = get().items;
        const ownerId = getBasketOwnerId(currentUserId());
        set((state) => ({
          ownerId,
          error: null,
          items: state.items.filter((item) => item.id !== productId),
        }));
        try {
          const existing = previous.find((i) => i.id === productId);
          const items = await removeItemFromBasket(ownerId, productId);
          set({ items, ownerId });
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
        } catch (error) {
          set({ items: previous, error: error instanceof Error ? error.message : 'Remove from basket failed' });
          throw error;
        }
      },

      clearBasket: async () => {
        const previous = get().items;
        const ownerId = getBasketOwnerId(currentUserId());
        set({ items: [], error: null, ownerId });
        try {
          await clearServerBasket(ownerId);
        } catch (error) {
          set({ items: previous, error: error instanceof Error ? error.message : 'Clear basket failed' });
          throw error;
        }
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
      partialize: (state) => ({ items: state.items, ownerId: state.ownerId }),
    },
  ),
);

export type { BasketItem };
