import { useQuery } from '@tanstack/react-query';
import { fetchProductDetailById } from '@/lib/api';
import { mapApiProduct } from '@/lib/category-mappers';
import { useWishlistStore } from '@/store/wishlistStore';
import type { Product } from '@/types/product';

/**
 * Favorites are keyed locally (wishlist store) but every product is
 * re-hydrated from the backend so prices, stock and images stay fresh.
 */
export function useFavorites() {
  const items = useWishlistStore((state) => state.items);
  const ids = items.map((item) => item.id);
  const key = ids.join(',');

  const query = useQuery<Product[]>({
    queryKey: ['favorites', key],
    enabled: ids.length > 0,
    staleTime: 60 * 1000,
    retry: 1,
    queryFn: async ({ signal }) => {
      const results = await Promise.all(
        ids.map(async (id) => {
          try {
            return mapApiProduct(await fetchProductDetailById(id, signal) as any);
          } catch {
            return items.find((item) => item.id === id) ?? null;
          }
        }),
      );
      return results.filter(Boolean) as Product[];
    },
  });

  return {
    ...query,
    products: query.data ?? items,
  };
}
