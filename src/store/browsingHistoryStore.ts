import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types/product';

interface BrowsingHistoryStore {
  viewedProducts: Product[];
  addToHistory: (product: Product) => void;
  clearHistory: () => void;
  getRecentlyViewed: (limit?: number) => Product[];
}

const MAX_HISTORY_ITEMS = 20;

export const useBrowsingHistoryStore = create<BrowsingHistoryStore>()(
  persist(
    (set, get) => ({
      viewedProducts: [],

      addToHistory: (product: Product) => {
        set((state) => {
          // Remove if already exists to move it to front
          const filtered = state.viewedProducts.filter((p) => p.id !== product.id);
          // Add to front and limit size
          const updated = [product, ...filtered].slice(0, MAX_HISTORY_ITEMS);
          return { viewedProducts: updated };
        });
      },

      clearHistory: () => set({ viewedProducts: [] }),

      getRecentlyViewed: (limit = 10) => {
        return get().viewedProducts.slice(0, limit);
      },
    }),
    {
      name: 'browsing-history-storage',
    }
  )
);
