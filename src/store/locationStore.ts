import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { migrateBrandedStorageKey } from '@/lib/branded-storage';

interface LocationStore {
  province: string;
  city: string;
  setLocation: (province: string, city: string) => void;
}

const LOCATION_STORAGE_KEY = 'bazarAzad-location';

migrateBrandedStorageKey(
  LOCATION_STORAGE_KEY,
  typeof window === 'undefined' ? undefined : window.localStorage,
);

export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      province: 'تهران',
      city: 'تهران',
      setLocation: (province, city) => {
        const cleanProvince = province.trim();
        const cleanCity = city.trim();
        if (!cleanProvince || !cleanCity) return;
        set({ province: cleanProvince, city: cleanCity });
      },
    }),
    {
      name: LOCATION_STORAGE_KEY,
      partialize: (state) => ({
        province: state.province,
        city: state.city,
      }),
    },
  ),
);
