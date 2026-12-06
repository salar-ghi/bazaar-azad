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
    } catch {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: "لطفاً دوباره تلاش کنید.",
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
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: "لطفاً دوباره تلاش کنید.",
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
      <SEO title={pageSeo['wishlist'].title} description={pageSeo['wishlist'].description} path={pageSeo['wishlist'].path} />
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Heart className="w-7 h-7 text-white fill-current" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white">
                {isSharedWishlist ? 'لیست علاقه‌مندی اشتراکی' : 'لیست علاقه‌مندی‌های من'}
              </h1>
              <p className="text-slate-500">
                {displayItems.length} محصول • مجموع: {formatPrice(totalPrice)} تومان
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {displayItems.length > 0 && (
              <>
                <Button
                  onClick={handleAddAllToCart}
                  className="h-12 px-6 rounded-xl bg-gradient-to-l from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 font-bold"
                >
                  <ShoppingCart className="w-5 h-5 ml-2" />
                  افزودن همه به سبد
                </Button>
                {!isSharedWishlist && (
                  <Button
                    onClick={() => setIsShareModalOpen(true)}
                    variant="outline"
                    className="h-12 px-6 rounded-xl"
                  >
                    <Share2 className="w-5 h-5 ml-2" />
                    اشتراک‌گذاری
                  </Button>
                )}
                {isSharedWishlist && (
                  <Button
                    onClick={handleAddSharedToWishlist}
                    variant="outline"
                    className="h-12 px-6 rounded-xl border-red-200 dark:border-red-800 text-red-500"
                  >
                    <Heart className="w-5 h-5 ml-2" />
                    افزودن به علاقه‌مندی‌های من
                  </Button>
                )}
                {!isSharedWishlist && (
                  <Button
                    onClick={clearWishlist}
                    variant="ghost"
                    className="h-12 px-6 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="w-5 h-5 ml-2" />
                    پاک کردن همه
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {displayItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayItems.map((product) => (
              <div
                key={product.id}
                className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={toImageSrc(product.image)}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  
                  {/* Badges */}
                  {product.discount && product.discount > 0 && (
                    <span className="absolute top-4 right-4 px-3 py-1.5 bg-gradient-to-l from-red-500 to-pink-500 text-white text-sm font-bold rounded-full shadow-lg">
                      {product.discount}٪ تخفیف
                    </span>
                  )}

                  {/* Remove Button */}
                  {!isSharedWishlist && (
                    <button
                      onClick={() => handleRemoveItem(product.id)}
                      className="absolute top-4 left-4 w-10 h-10 bg-white/90 dark:bg-slate-800/90 rounded-full flex items-center justify-center shadow-lg hover:bg-red-50 dark:hover:bg-red-900/30 hover:scale-110 transition-all"
                    >
                      <Trash2 className="w-5 h-5 text-red-500" />
                    </button>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 space-y-4">
                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold">{product.rating}</span>
                    {product.reviewCount && (
                      <span className="text-xs text-slate-400">({product.reviewCount} نظر)</span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2 min-h-[3rem]">
                    {product.name}
                  </h3>

                  {/* Price */}
                  <div className="space-y-1">
                    {product.originalPrice && product.originalPrice > product.price && (
                      <div className="text-sm text-slate-400 line-through">
                        {formatPrice(product.originalPrice)} تومان
                      </div>
                    )}
                    <div className="text-xl font-black text-slate-900 dark:text-white">
                      {formatPrice(product.discountPrice || product.price)}
                      <span className="text-sm font-medium text-slate-500 mr-1">تومان</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={() => handleAddToCart(product)}
                      className="flex-1 h-12 rounded-xl bg-gradient-to-l from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 font-bold"
                    >
                      <ShoppingCart className="w-4 h-4 ml-2" />
                      افزودن به سبد
                    </Button>
                    <Link to={`/product/${product.id}`}>
                      <Button variant="outline" className="h-12 px-4 rounded-xl">
                        <ArrowRight className="w-5 h-5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-12 h-12 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              لیست علاقه‌مندی خالی است
            </h2>
            <p className="text-slate-500 mb-6 max-w-md">
              محصولات مورد علاقه خود را با کلیک روی آیکون قلب به این لیست اضافه کنید
            </p>
            <Link to="/">
              <Button className="h-12 px-8 rounded-xl bg-gradient-to-l from-red-500 to-pink-500 text-white font-bold">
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
