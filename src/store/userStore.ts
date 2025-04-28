
import { create } from 'zustand';

export interface UserAddress {
  id: number;
  fullName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

export interface UserOrder {
  id: number;
  orderDate: string;
  items: {
    id: number;
    productId: number;
    name: string;
    image: string;
    price: number;
    quantity: number;
  }[];
  totalPrice: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  addresses: UserAddress[];
  orders: UserOrder[];
}

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  updateAddress: (addressId: number, address: Partial<UserAddress>) => void;
  removeAddress: (addressId: number) => void;
}

// Mock user data for demonstration
const mockUser: User = {
  id: 1,
  name: 'کاربر آزمایشی',
  email: 'user@example.com',
  phone: '09123456789',
  avatar: 'https://i.pravatar.cc/300',
  addresses: [
    {
      id: 1,
      fullName: 'کاربر آزمایشی',
      address: 'خیابان ولیعصر، پلاک 123',
      city: 'تهران',
      state: 'تهران',
      zipCode: '1234567890',
      isDefault: true
    }
  ],
  orders: [
    {
      id: 1,
      orderDate: '2023-08-15',
      items: [
        {
          id: 1,
          productId: 1,
          name: 'لپ تاپ ایسوس مدل ROG Strix G18',
          image: 'https://dkstatics-public.digikala.com/digikala-products/8b926f0256a78a82ad576558a3af2d04e68c799d_1676450034.jpg',
          price: 82000000,
          quantity: 1
        }
      ],
      totalPrice: 82000000,
      status: 'delivered'
    }
  ]
};

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  
  login: async (email: string, password: string) => {
    set({ isLoading: true });
    
    // Simulating API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In a real app, you would validate credentials with your API
    if (email === 'user@example.com' && password === 'password') {
      set({ user: mockUser, isAuthenticated: true, isLoading: false });
    } else {
      // Handle login error
      set({ isLoading: false });
      throw new Error('Invalid credentials');
    }
  },
  
  signup: async (name: string, email: string, password: string) => {
    set({ isLoading: true });
    
    // Simulating API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In a real app, you would register the user with your API
    const newUser: User = {
      ...mockUser,
      name,
      email,
    };
    
    set({ user: newUser, isAuthenticated: true, isLoading: false });
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  
  updateUser: (userData) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...userData } : null
    }));
  },
  
  addAddress: (address) => {
    set((state) => {
      if (!state.user) return state;
      
      const newAddress = {
        ...address,
        id: Math.max(0, ...state.user.addresses.map(a => a.id)) + 1
      };
      
      return {
        user: {
          ...state.user,
          addresses: [...state.user.addresses, newAddress]
        }
      };
    });
  },
  
  updateAddress: (addressId, addressData) => {
    set((state) => {
      if (!state.user) return state;
      
      return {
        user: {
          ...state.user,
          addresses: state.user.addresses.map(addr => 
            addr.id === addressId ? { ...addr, ...addressData } : addr
          )
        }
      };
    });
  },
  
  removeAddress: (addressId) => {
    set((state) => {
      if (!state.user) return state;
      
      return {
        user: {
          ...state.user,
          addresses: state.user.addresses.filter(addr => addr.id !== addressId)
        }
      };
    });
  },
}));
