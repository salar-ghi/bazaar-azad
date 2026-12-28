import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Sparkles, Clock, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/product';
import { useWishlistStore } from '@/store/wishlistStore';
import { useBrowsingHistoryStore } from '@/store/browsingHistoryStore';
import { useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';
import { filterOutMockProducts, isMockProduct } from '@/lib/mock-guard';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';

interface ProductRecommendationsProps {
  currentProductId: number;
  currentCategory: string;
  currentBrand?: string;
  /** Product pool used to compute recommendations. */
  productsPool?: Product[];
}

const ProductRecommendations: React.FC<ProductRecommendationsProps> = ({
  currentProductId,
  currentCategory,
  currentBrand,
  productsPool,
}) => {
  const { items: wishlistItems, isInWishlist, toggleItem } = useWishlistStore();
  const { viewedProducts } = useBrowsingHistoryStore();
  const { addItem } = useBasketStore();
  const { toast } = useToast();

  // Generate smart recommendations
  const recommendations = useMemo(() => {
    const seen = new Set<number>([currentProductId]);
    const result: { product: Product; reason: string; score: number }[] = [];

    // 1. Products from wishlist categories (highest priority)
    const wishlistCategories = [...new Set(wishlistItems.map((p) => p.category))];
    const wishlistBrands = [...new Set(wishlistItems.map((p) => p.brand).filter(Boolean))];

    // 2. Products from browsing history categories
    const historyCategories = [...new Set(viewedProducts.map((p) => p.category))];
    const historyBrands = [...new Set(viewedProducts.map((p) => p.brand).filter(Boolean))];

    const pool = filterOutMockProducts(productsPool ?? []);
    pool.forEach((product) => {
      if (seen.has(product.id)) return;

      let score = 0;
      let reason = '';

      // Same category as current product
      if (product.category === currentCategory) {
        score += 30;
        reason = 'محصول مشابه';
      }

      // Same brand as current product
      if (currentBrand && product.brand === currentBrand) {
        score += 25;
        reason = `محصولات ${currentBrand}`;
      }

      // From wishlist categories
      if (wishlistCategories.includes(product.category)) {
        score += 40;
        reason = 'بر اساس علاقه‌مندی‌ها';
      }

      // From wishlist brands
      if (wishlistBrands.includes(product.brand || '')) {
        score += 35;
        reason = 'برند مورد علاقه شما';
      }

      // From browsing history categories
      if (historyCategories.includes(product.category)) {
        score += 20;
        reason = reason || 'بر اساس بازدیدهای اخیر';
      }

      // From browsing history brands
      if (historyBrands.includes(product.brand || '')) {
        score += 15;
        reason = reason || 'برند بازدید شده';
      }

      // Boost for discounted items
      if (product.discountPercentage && product.discountPercentage > 10) {
        score += 10;
      }

      // Boost for highly rated items
      if (product.rating >= 4.5) {
        score += 10;
      }

      // Boost for new items
      if (product.isNew) {
        score += 5;
      }

      if (score > 0) {
        result.push({ product, reason, score });
        seen.add(product.id);
      }
    });

    // Sort by score and take top 8
    return result
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [currentProductId, currentCategory, currentBrand, wishlistItems, viewedProducts, productsPool]);

  // Recently viewed products (excluding current)
  const recentlyViewed = useMemo(() => {
    return filterOutMockProducts(viewedProducts)
      .filter((p) => p.id !== currentProductId)
      .slice(0, 6);
  }, [viewedProducts, currentProductId]);

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isMockProduct(product)) return;
    try {
      await addItem(product);
      toast({
        title: 'به سبد خرید اضافه شد',
        description: product.name,
      });
    } catch (error) {
      const { formatBasketErrorMessage } = await import('@/store/basketStore');
      toast({
        title: 'خطا در افزودن به سبد خرید',
        description: formatBasketErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleToggleWishlist = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isMockProduct(product)) return;
    toggleItem(product);
    toast({
      title: isInWishlist(product.id) ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد',
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const ProductCard = ({ product, reason }: { product: Product; reason?: string }) => {
    const inWishlist = isInWishlist(product.id);

    return (
      <Link
        to={`/product/${product.id}`}
        className="group relative bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.15)] ring-1 ring-black/5 hover:ring-primary/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
          <img
            src={toImageSrc(product.thumbnailUrl || product.image)}
            alt={product.name}
            width={320}
            height={320}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Reason badge */}
          {reason && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-gradient-to-r from-primary to-primary/80 text-white border-0 text-[9px] sm:text-[10px] px-1.5 py-0.5">
                <Sparkles className="w-2.5 h-2.5 ml-1" />
                {reason}
              </Badge>
            </div>
          )}

          {/* Discount badge */}
          {product.discountPercentage && (
            <Badge className="absolute top-2 left-2 bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 text-[9px] sm:text-[10px] px-1.5 py-0.5">
              {product.discountPercentage}٪
            </Badge>
          )}

          {/* Action buttons */}
          <div className="absolute bottom-2 left-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
            <Button
              size="sm"
              className="flex-1 h-8 bg-white/95 dark:bg-slate-800/95 text-slate-900 dark:text-white hover:bg-white backdrop-blur-sm rounded-lg text-[10px] sm:text-[11px]"
              onClick={(e) => handleAddToCart(product, e)}
            >
              <ShoppingCart className="w-3.5 h-3.5 ml-1" />
              خرید
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className={cn(
                'w-8 h-8 rounded-lg backdrop-blur-sm',
                inWishlist
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-white/95 dark:bg-slate-800/95 hover:bg-white'
              )}
              onClick={(e) => handleToggleWishlist(product, e)}
            >
              <Heart className={cn('w-3.5 h-3.5', inWishlist && 'fill-current')} />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-2.5 space-y-1.5">
          <h4 className="font-medium text-[10px] sm:text-[11px] text-slate-800 dark:text-white line-clamp-2 leading-relaxed group-hover:text-primary transition-colors">
            {product.name}
          </h4>

          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-[9px] sm:text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              {product.rating}
            </span>
          </div>

          <div className="flex items-end justify-between pt-1">
            <div className="space-y-0.5">
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-[9px] sm:text-[10px] text-slate-400 line-through block">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white">
                {formatPrice(product.discountPrice || product.price)}
                <span className="text-[9px] sm:text-[10px] font-normal text-slate-500 mr-1">تومان</span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  };

  if (recommendations.length === 0 && recentlyViewed.length === 0) {
    return null;
  }

  return (
    <div className="space-y-10">
      {/* Smart Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          <div className="p-4 sm:p-6 border-b border-slate-100 bg-gradient-to-l from-primary/5 to-secondary/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800">پیشنهادات ویژه برای شما</h3>
                <p className="text-[10px] sm:text-[11px] text-slate-500">بر اساس علاقه‌مندی‌ها و بازدیدهای شما</p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {recommendations.map(({ product, reason }) => (
                <ProductCard key={product.id} product={product} reason={reason} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          <div className="p-4 sm:p-6 border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800">بازدیدهای اخیر شما</h3>
                <p className="text-[10px] sm:text-[11px] text-slate-500">محصولاتی که اخیراً مشاهده کردید</p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {recentlyViewed.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductRecommendations;
