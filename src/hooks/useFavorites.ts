import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProductDetailById, type HomeApiResponse } from '@/lib/api';
import { mapApiProduct } from '@/lib/category-mappers';
import type { CategoryPageData } from '@/lib/services/categoryService';
import type { FullProductData } from '@/lib/services/productService';
import { useWishlistStore } from '@/store/wishlistStore';
import { filterOutMockProducts } from '@/lib/mock-guard';
import type { Product } from '@/types/product';

/**
 * Favorites are keyed locally (wishlist store) and hydrated from backend.
 * Checks React Query cache first (product-full, home-data, category-products, products-all)
 * to avoid N+1 network requests for items already loaded in the session.
 */
export function useFavorites() {
  const queryClient = useQueryClient();
  const rawItems = useWishlistStore((state) => state.items);
  const items = filterOutMockProducts(rawItems);
  const ids = items.map((item) => item.id);
  const key = ids.join(',');

  const query = useQuery<Product[]>({
    queryKey: ['favorites', key],
    enabled: ids.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async ({ signal }) => {
      // Build an O(1) lookup of already-cached products across the session.
      const cachedById = new Map<number, Product>();

      const allCached = queryClient.getQueryData<Product[]>(['products-all']);
      for (const p of allCached ?? []) cachedById.set(p.id, p);

      for (const [, home] of queryClient.getQueriesData<HomeApiResponse>({ queryKey: ['home-data'] })) {
        for (const c of home?.productCarousels ?? []) {
          for (const raw of c.products ?? []) {
            if (!cachedById.has(raw.id)) cachedById.set(raw.id, mapApiProduct(raw));
          }
        }
      }

      for (const prefix of [['category-products'], ['perfume-products'], ['coffee-products'], ['sports-products']]) {
        for (const [, data] of queryClient.getQueriesData<CategoryPageData>({ queryKey: prefix })) {
          for (const p of data?.products ?? []) {
            if (!cachedById.has(p.id)) cachedById.set(p.id, p);
          }
        }
      }

      const results = await Promise.all(
        ids.map(async (id) => {
          const full = queryClient.getQueryData<FullProductData>(['product-full', String(id)]);
          if (full?.product) return full.product;
          const cached = cachedById.get(id);
          if (cached) return cached;

          try {
            return mapApiProduct((await fetchProductDetailById(id, signal)) as any);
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
