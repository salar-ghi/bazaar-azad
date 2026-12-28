import React, { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, ShoppingCart, Share2, Trash2, ArrowRight, Star } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/store/wishlistStore';
import { useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';
import { fetchProductDetailById, type HomeApiResponse } from '@/lib/api';
import { mapApiProduct } from '@/lib/category-mappers';
import { filterOutMockProducts, isMockProduct } from '@/lib/mock-guard';
import type { CategoryPageData } from '@/lib/services/categoryService';
import type { FullProductData } from '@/lib/services/productService';
import WishlistShareModal from '@/components/wishlist/WishlistShareModal';
import { Product } from '@/types/product';
import { toImageSrc } from '@/lib/base64';

const WishlistPage = () => {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [isShareModalOpen, setIsShareModalOpen] = React.useState(false);
  const { items: rawItems, removeItem, clearWishlist, addItem: addToWishlist } = useWishlistStore();
  const items = useMemo(() => filterOutMockProducts(rawItems), [rawItems]);
  const { addItem: addToBasket } = useBasketStore();
  const { toast } = useToast();

  // Check for shared wishlist via URL params and resolve live API products
  const sharedIdsParam = searchParams.get('ids');
  const sharedIds = useMemo(() => {
    if (!sharedIdsParam) return null;
    const parsed = sharedIdsParam
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    return Array.from(new Set(parsed));
  }, [sharedIdsParam]);

  const { data: sharedProducts } = useQuery<Product[]>({
    queryKey: ['shared-wishlist', sharedIds?.join(',') ?? ''],
    enabled: Boolean(sharedIds && sharedIds.length > 0),
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ signal }) => {
      if (!sharedIds?.length) return [];
      const cachedById = new Map<number, Product>();
      for (const p of queryClient.getQueryData<Product[]>(['products-all']) ?? []) {
        cachedById.set(p.id, p);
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
      const results = await Promise.all(
        sharedIds.map(async (id) => {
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
      return filterOutMockProducts(results.filter((p): p is Product => Boolean(p)));
    },
  });

  const isSharedWishlist = Boolean(sharedIdsParam);
  const displayItems = isSharedWishlist ? (sharedProducts ?? []) : items;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const handleAddToCart = async (product: Product) => {
    if (isMockProduct(product)) return;
    try {
      await addToBasket(product);
      toast({
        title: "به سبد اضافه شد",
        description: product.name,
      });
    } catch (error) {
      const { formatBasketErrorMessage } = await import('@/store/basketStore');
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: formatBasketErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const handleAddAllToCart = async () => {
    const validItems = filterOutMockProducts(displayItems);
    const results = await Promise.allSettled(validItems.map((item) => addToBasket(item)));
    const addedCount = results.filter((r) => r.status === 'fulfilled').length;
    if (addedCount > 0) {
      toast({
        title: "همه به سبد اضافه شدند",
        description: `${addedCount} محصول به سبد خرید اضافه شد`,
      });
    } else {
      const firstFailure = results.find(
        (r): r is PromiseRejectedResult => r.status === 'rejected',
      )?.reason;
      const { formatBasketErrorMessage } = await import('@/store/basketStore');
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: formatBasketErrorMessage(firstFailure),
        variant: "destructive",
      });
    }
  };

  const handleRemoveItem = (productId: number) => {
    removeItem(productId);
    toast({
      title: "حذف شد",
      description: "محصول از علاقه‌مندی‌ها حذف شد",
    });
  };

  const handleAddSharedToWishlist = () => {
    if (sharedProducts && sharedProducts.length > 0) {
      sharedProducts.forEach(product => addToWishlist(product));
      toast({
        title: "اضافه شد",
        description: `${sharedProducts.length} محصول به علاقه‌مندی‌های شما اضافه شد`,
      });
    }
  };

  const totalPrice = displayItems.reduce((sum, item) => sum + (item.discountPrice || item.price), 0);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <SEO title={pageSeo['wishlist'].title} description={pageSeo['wishlist'].description} path={pageSeo['wishlist'].path} noindex />
      <Navbar />
      
      <main className="flex-grow container mx-auto px-3 sm:px-4 py-5 sm:py-6">
        {/* Header */}
        <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl flex items-center justify-center shadow-sm shrink-0">
              <Heart className="w-5 h-5 text-white fill-current" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight truncate">
                {isSharedWishlist ? 'لیست علاقه‌مندی اشتراکی' : 'لیست علاقه‌مندی‌های من'}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {displayItems.length.toLocaleString('fa-IR')} محصول • مجموع: {formatPrice(totalPrice)} تومان
              </p>
            </div>
          </div>

          {/* Actions */}
          {displayItems.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleAddAllToCart}
                size="sm"
                className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-primary text-white text-xs sm:text-sm font-medium"
              >
                <ShoppingCart className="w-4 h-4 ml-1.5" />
                افزودن همه به سبد
              </Button>
              {!isSharedWishlist && (
                <Button
                  onClick={() => setIsShareModalOpen(true)}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3.5 rounded-xl text-xs sm:text-sm"
                >
                  <Share2 className="w-4 h-4 ml-1.5" />
                  اشتراک‌گذاری
                </Button>
              )}
              {isSharedWishlist && (
                <Button
                  onClick={handleAddSharedToWishlist}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3.5 rounded-xl border-rose-200 text-rose-600 text-xs sm:text-sm"
                >
                  <Heart className="w-4 h-4 ml-1.5" />
                  افزودن به لیست من
                </Button>
              )}
              {!isSharedWishlist && (
                <Button
                  onClick={clearWishlist}
                  variant="ghost"
                  size="sm"
                  className="h-9 px-3.5 rounded-xl text-rose-500 hover:bg-rose-50 text-xs sm:text-sm"
                >
                  <Trash2 className="w-4 h-4 ml-1.5" />
                  پاک کردن همه
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Products Grid */}
        {displayItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {displayItems.map((product) => {
              const baseOriginal =
                product.originalPrice && product.originalPrice > product.price
                  ? product.originalPrice
                  : product.price;
              const hasDiscount = Boolean(
                product.discountPrice &&
                  product.discountPrice > 0 &&
                  product.discountPrice < baseOriginal,
              );
              const finalPrice = hasDiscount ? product.discountPrice! : product.price;
              const displayOriginal = baseOriginal > finalPrice ? baseOriginal : undefined;
              const discountPct =
                product.discountPercentage ??
                product.discount ??
                (displayOriginal && finalPrice > 0
                  ? Math.round(((displayOriginal - finalPrice) / displayOriginal) * 100)
                  : undefined);

              return (
                <div
                  key={product.id}
                  className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 hover:shadow-md transition-all duration-300"
                >
                  {/* Image */}
                  <div className="relative aspect-square overflow-hidden bg-white">
                    <Link to={`/product/${product.id}`} className="block w-full h-full">
                      <img
                        src={toImageSrc(product.thumbnailUrl || product.image)}
                        alt={product.name}
                        width={320}
                        height={320}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain p-2.5 sm:p-3 bg-white transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>

                    {/* Badges */}
                    {discountPct && discountPct > 0 && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full shadow-sm">
                        {discountPct.toLocaleString('fa-IR')}٪-
                      </span>
                    )}

                    {/* Remove Button */}
                    {!isSharedWishlist && (
                      <button
                        type="button"
                        aria-label="حذف از علاقه‌مندی‌ها"
                        onClick={() => handleRemoveItem(product.id)}
                        className="absolute top-2 left-2 w-8 h-8 bg-white/95 dark:bg-slate-800/95 border border-slate-200/70 rounded-full flex items-center justify-center shadow-sm hover:bg-rose-50 hover:scale-105 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      </button>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-2.5 sm:p-3.5 flex flex-col flex-grow gap-2">
                    {/* Rating */}
                    {product.rating > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-[11px] font-semibold text-slate-700">{product.rating.toFixed(1)}</span>
                        {product.reviewCount && product.reviewCount > 0 && (
                          <span className="text-[10px] text-muted-foreground">
                            ({product.reviewCount.toLocaleString('fa-IR')})
                          </span>
                        )}
                      </div>
                    )}

                    {/* Title */}
                    <Link
                      to={`/product/${product.id}`}
                      className="text-xs sm:text-sm font-medium leading-5 text-slate-900 dark:text-white line-clamp-2 min-h-[2.5rem] hover:text-primary transition-colors"
                    >
                      {product.name}
                    </Link>

                    {/* Price */}
                    <div className="mt-auto space-y-0.5 pt-1">
                      {displayOriginal && (
                        <div className="text-[11px] text-muted-foreground line-through tabular-nums">
                          {formatPrice(displayOriginal)} تومان
                        </div>
                      )}
                      <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatPrice(finalPrice)}
                        <span className="text-[10px] sm:text-[11px] font-normal text-muted-foreground mr-1">
                          تومان
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1.5 pt-2 border-t border-slate-100">
                      <Button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="flex-1 h-8 sm:h-9 rounded-xl bg-slate-900 hover:bg-primary text-white text-xs font-medium px-2"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 ml-1 shrink-0" />
                        <span className="truncate">افزودن به سبد</span>
                      </Button>
                      <Link to={`/product/${product.id}`} aria-label="مشاهده محصول">
                        <Button variant="outline" size="icon" className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl shrink-0">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              لیست علاقه‌مندی خالی است
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mb-5 max-w-md">
              محصولات مورد علاقه خود را با کلیک روی آیکون قلب به این لیست اضافه کنید
            </p>
            <Link to="/">
              <Button className="h-9 px-5 rounded-xl bg-gradient-to-l from-rose-500 to-pink-500 text-white text-xs sm:text-sm font-medium">
                مشاهده محصولات
              </Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />

      {/* Share Modal */}
      <WishlistShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
};

export default WishlistPage;
