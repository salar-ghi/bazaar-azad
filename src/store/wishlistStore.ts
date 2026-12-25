import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types/product';
import { trackActivity } from '@/lib/activity';
import { filterOutMockProducts, isMockProduct } from '@/lib/mock-guard';
import { toPersistedProductSummary } from '@/lib/base64';

interface WishlistStore {
  items: Product[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  toggleItem: (product: Product) => void;
  clearWishlist: () => void;
  getShareableLink: () => string;
  getShareableText: () => string;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product: Product) => {
        if (isMockProduct(product)) return;
        set((state) => {
          if (state.items.find((item) => item.id === product.id)) {
            return state;
          }
          return { items: [...state.items, product] };
        });
      },

      removeItem: (productId: number) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },

      isInWishlist: (productId: number) => {
        return get().items.some((item) => item.id === productId);
      },

      toggleItem: (product: Product) => {
        const { isInWishlist, addItem, removeItem } = get();
        const removing = isInWishlist(product.id);
        if (removing) {
          removeItem(product.id);
        } else {
          if (isMockProduct(product)) return;
          addItem(product);
        }
        trackActivity({
          eventType: 'wishlist_toggle',
          entityType: 'product',
          entityId: product.id,
          value: product.discountPrice ?? product.price,
          metadata: {
            action: removing ? 'remove' : 'add',
            category: product.category,
            brand: product.brand,
          },
        });
      },

      clearWishlist: () => set({ items: [] }),

      getShareableLink: () => {
        const items = get().items;
        const ids = items.map((item) => item.id).join(',');
        const baseUrl = window.location.origin;
        return `${baseUrl}/wishlist?ids=${ids}`;
      },

      getShareableText: () => {
        const items = get().items;
        if (items.length === 0) return 'لیست علاقه‌مندی من خالی است';
        
        const productNames = items.map((item) => `• ${item.name}`).join('\n');
        return `لیست علاقه‌مندی‌های من در bazarAzad:\n\n${productNames}\n\nبرای مشاهده: ${get().getShareableLink()}`;
      },
    }),
    {
      name: 'wishlist-storage',
      partialize: (state) => ({
        items: state.items.map(toPersistedProductSummary),
      }),
      merge: (persistedState, currentState) => {
        const incoming = (persistedState ?? {}) as Partial<WishlistStore>;
        return {
          ...currentState,
          ...incoming,
          items: filterOutMockProducts(incoming.items ?? currentState.items).map(
            toPersistedProductSummary,
          ),
        };
      },
    }
  )
);
