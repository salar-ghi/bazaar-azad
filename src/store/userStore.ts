import { migrateBrandedStorageKey } from '@/lib/branded-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  apiLogin,
  apiSignup,
  clearAuthTokens,
  setAuthTokens,
} from '@/lib/auth';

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
  id: string | number;
  username: string;
  phoneNumber: string;
  name?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  addresses: UserAddress[];
  orders: UserOrder[];
}

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phoneNumber: string, password: string) => Promise<void>;
  signup: (username: string, phoneNumber: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  updateAddress: (addressId: number, address: Partial<UserAddress>) => void;
  removeAddress: (addressId: number) => void;
}


function parseJwtPayload(token: string): Record<string, unknown> {
  const [, payload] = token.split('.');
  if (!payload || typeof window === 'undefined') return {};
  const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return JSON.parse(window.atob(padded));
}

function buildUserFromToken(token: string, fallback: Partial<User>): User {
  const claims = parseJwtPayload(token);
  const id =
    claims.sub ??
    claims.nameid ??
    claims.userId ??
    claims.uid ??
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
  const username =
    claims.unique_name ??
    claims.username ??
    claims.name ??
    fallback.username ??
    fallback.phoneNumber ??
    '';

  return buildDefaultUser({
    ...fallback,
    id: id == null ? fallback.id : String(id),
    username: String(username),
    email: String(claims.email ?? fallback.email ?? ''),
  });
}

function buildDefaultUser(overrides: Partial<User>): User {
  return {
    id: overrides.id ?? 0,
    username: overrides.username ?? '',
    phoneNumber: overrides.phoneNumber ?? '',
    name: overrides.name ?? '',
    lastName: overrides.lastName ?? '',
    email: overrides.email ?? '',
    phone: overrides.phone ?? overrides.phoneNumber ?? '',
    avatar: overrides.avatar,
    addresses: overrides.addresses ?? [],
    orders: overrides.orders ?? [],
  };
}

migrateBrandedStorageKey('bazarAzad-user', typeof window === 'undefined' ? undefined : window.localStorage);

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (phoneNumber, password) => {
        set({ isLoading: true });
        try {
          const res = await apiLogin({ phoneNumber, password });
          if (!res?.data?.token) {
            throw new Error(res?.message || 'Login failed');
          }
          setAuthTokens(res.data.token, res.data.refreshToken);
          set({
            user: buildUserFromToken(res.data.token, { phoneNumber, username: phoneNumber }),
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      signup: async (username, phoneNumber, password) => {
        set({ isLoading: true });
        try {
          await apiSignup({ username, phoneNumber, password });
          // After signup, auto-login so token/refresh are stored.
          const res = await apiLogin({ phoneNumber, password });
          if (res?.data?.token) {
            setAuthTokens(res.data.token, res.data.refreshToken);
            set({
              user: buildUserFromToken(res.data.token, { username, phoneNumber }),
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            set({ isLoading: false });
          }
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: () => {
        clearAuthTokens();
        set({ user: null, isAuthenticated: false });
      },

      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }));
      },

      addAddress: (address) => {
        set((state) => {
          if (!state.user) return state;
          const newAddress = {
            ...address,
            id: Math.max(0, ...state.user.addresses.map((a) => a.id)) + 1,
          };
          return {
            user: { ...state.user, addresses: [...state.user.addresses, newAddress] },
          };
        });
      },

      updateAddress: (addressId, addressData) => {
        set((state) => {
          if (!state.user) return state;
          return {
            user: {
              ...state.user,
              addresses: state.user.addresses.map((addr) =>
                addr.id === addressId ? { ...addr, ...addressData } : addr,
              ),
            },
          };
        });
      },

      removeAddress: (addressId) => {
        set((state) => {
          if (!state.user) return state;
          return {
            user: {
              ...state.user,
              addresses: state.user.addresses.filter((addr) => addr.id !== addressId),
            },
          };
        });
      },
    }),
    {
      name: 'bazarAzad-user',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
);
