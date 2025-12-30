
import { create } from 'zustand';
import { Product } from '@/types/product';

interface CompareStore {
  items: Product[];
  addItem: (product: Product) => boolean;
  removeItem: (productId: number) => void;
  clearItems: () => void;
  isInCompare: (productId: number) => boolean;
  canAdd: (product: Product) => boolean;
}

const MAX_COMPARE_ITEMS = 4;

export const useCompareStore = create<CompareStore>((set, get) => ({
  items: [],
  
  addItem: (product: Product) => {
    const state = get();
    
    // Check if already in compare
    if (state.items.find(item => item.id === product.id)) {
      return false;
    }
    
    // Check if max items reached
    if (state.items.length >= MAX_COMPARE_ITEMS) {
      return false;
    }
    
    // Check if same category (first item sets the category)
    if (state.items.length > 0 && state.items[0].category !== product.category) {
      return false;
    }
    
    set((state) => ({
      items: [...state.items, product]
    }));
    
    return true;
  },
  
  removeItem: (productId: number) => {
    set((state) => ({
      items: state.items.filter(item => item.id !== productId)
    }));
  },
  
  clearItems: () => set({ items: [] }),
  
  isInCompare: (productId: number) => {
    return get().items.some(item => item.id === productId);
  },
  
  canAdd: (product: Product) => {
    const state = get();
    
    if (state.items.length >= MAX_COMPARE_ITEMS) {
      return false;
    }
    
    if (state.items.length > 0 && state.items[0].category !== product.category) {
      return false;
    }
    
    return true;
  }
}));
