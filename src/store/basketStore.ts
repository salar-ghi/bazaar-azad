
import { create } from 'zustand';
import { Product } from '@/types/product';

interface BasketItem extends Product {
  quantity: number;
}

interface BasketStore {
  items: BasketItem[];
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearBasket: () => void;
  getTotalPrice: () => number;
  getItemsCount: () => number;
}

export const useBasketStore = create<BasketStore>((set, get) => ({
  items: [],
  
  addItem: (product: Product, quantity = 1) => {
    set((state) => {
      const existingItem = state.items.find(item => item.id === product.id);
      
      if (existingItem) {
        return {
          items: state.items.map(item => 
            item.id === product.id 
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        };
      } else {
        return {
          items: [...state.items, { ...product, quantity }]
        };
      }
    });
  },
  
  updateQuantity: (productId: number, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    
    set((state) => ({
      items: state.items.map(item => 
        item.id === productId 
          ? { ...item, quantity }
          : item
      )
    }));
  },
  
  removeItem: (productId: number) => {
    set((state) => ({
      items: state.items.filter(item => item.id !== productId)
    }));
  },
  
  clearBasket: () => set({ items: [] }),
  
  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      const price = item.discountPrice || item.price;
      return total + (price * item.quantity);
    }, 0);
  },
  
  getItemsCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },
}));
