import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types/product';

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
        if (isInWishlist(product.id)) {
          removeItem(product.id);
        } else {
          addItem(product);
        }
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
        return `لیست علاقه‌مندی‌های من در پارسی‌بازار:\n\n${productNames}\n\nبرای مشاهده: ${get().getShareableLink()}`;
      },
    }),
    {
      name: 'wishlist-storage',
    }
  )
);
