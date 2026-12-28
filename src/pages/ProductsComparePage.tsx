
import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';
import { useCompareStore } from '@/store/compareStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { fetchProductDetailById, type HomeApiResponse } from '@/lib/api';
import { mapApiProduct } from '@/lib/category-mappers';
import { filterOutMockProducts } from '@/lib/mock-guard';
import type { CategoryPageData } from '@/lib/services/categoryService';
import type { FullProductData } from '@/lib/services/productService';
import type { Product } from '@/types/product';
import CompareContent from '@/components/compare/CompareContent';
import EmptyCompare from '@/components/compare/EmptyCompare';

const ProductsComparePage = () => {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isAuthenticated } = useUserStore();
  const compareItems = useCompareStore((state) => state.items);
  const { isInWishlist, toggleItem: toggleWishlist } = useWishlistStore();

  const idsParam = searchParams.get('ids');
  const requestedIds = useMemo(() => {
    if (!idsParam) return [];
    const parsed = idsParam
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    return Array.from(new Set(parsed));
  }, [idsParam]);

  const { data: queryProducts } = useQuery<Product[]>({
    queryKey: ['compare-products', requestedIds.join(',')],
    enabled: requestedIds.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ signal }) => {
      const cachedById = new Map<number, Product>();
      for (const p of compareItems) cachedById.set(p.id, p);
      for (const p of queryClient.getQueryData<Product[]>(['products-all']) ?? []) {
        if (!cachedById.has(p.id)) cachedById.set(p.id, p);
      }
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

      const resolved = await Promise.all(
        requestedIds.map(async (id) => {
          const full = queryClient.getQueryData<FullProductData>(['product-full', String(id)]);
          if (full?.product) return full.product;
          const cached = cachedById.get(id);
          if (cached) return cached;
          try {
            return mapApiProduct((await fetchProductDetailById(id, signal)) as any);
          } catch {
            return null;
          }
        }),
      );
      const valid = filterOutMockProducts(resolved.filter((p): p is Product => Boolean(p)));
      if (!valid.length) return [];
      const baseCategory = valid[0].category;
      return valid.filter((p) => p.category === baseCategory);
    },
  });

  const comparableProducts = useMemo(() => {
    const source = requestedIds.length > 0 ? (queryProducts ?? []) : filterOutMockProducts(compareItems);
    return source.map((product) => ({
      ...product,
      isFavorite: isInWishlist(product.id),
    }));
  }, [compareItems, isInWishlist, queryProducts, requestedIds.length]);

  const handleToggleFavorite = (productId: number) => {
    if (!isAuthenticated) {
      toast({
        title: "لطفاً وارد حساب کاربری شوید",
        description: "برای افزودن محصول به علاقه‌مندی‌ها، ابتدا باید وارد حساب کاربری خود شوید.",
      });
      return;
    }

    const target = comparableProducts.find((p) => p.id === productId);
    if (!target) return;

    const wasFavorite = isInWishlist(productId);
    toggleWishlist(target);
    toast({
      title: wasFavorite ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: target.name,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={pageSeo['compare'].title} description={pageSeo['compare'].description} path={pageSeo['compare'].path} noindex />
      <Navbar />
      
      <main className="flex-grow container mx-auto py-8 px-4">
        {comparableProducts.length === 0 ? (
          <EmptyCompare />
        ) : (
          <CompareContent 
            comparableProducts={comparableProducts} 
            handleToggleFavorite={handleToggleFavorite}
          />
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductsComparePage;
