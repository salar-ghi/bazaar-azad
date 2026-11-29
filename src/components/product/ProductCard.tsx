import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn, isNewProduct } from '@/lib/utils';
import { Product } from '@/types/product';
import { useBasketStore } from '@/store/basketStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { toImageSrc } from '@/lib/base64';
import { prefetchProduct } from '@/lib/route-prefetch';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'special';
  onToggleFavorite?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'default',
  onToggleFavorite,
}) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToBasket = useBasketStore((state) => state.addItem);
  // Fine-grained boolean selector avoids re-rendering every card when one item's wishlist state changes.
  const isInWishlistStore = useWishlistStore((state) =>
    state.items.some((i) => i.id === product.id),
  );
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);

  const isDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
  const computedDiscountPct =
    product.discountPercentage ??
    (isDiscount && product.price > 0
      ? Math.round(((product.price - (product.discountPrice ?? product.price)) / product.price) * 100)
      : undefined);
  const isOutOfStock =
    product.stockQuantity === 0 ||
    product.availability === 'out_of_stock' ||
    product.availability === 'unavailable';
  const isWishlisted = isInWishlistStore || product.isFavorite;
  const showNewBadge = isNewProduct(product) && !isDiscount;
  const hasRating = typeof product.rating === 'number' && product.rating > 0;
  const finalPrice = isDiscount ? product.discountPrice! : product.price;

  const goToProduct = () => navigate(`/product/${product.id}`);
  const handlePrefetch = () => prefetchProduct(queryClient, product.id);

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAddToBasket = async (e: React.MouseEvent) => {
    stop(e);
    if (isOutOfStock) return;
    try {
      await addToBasket(product, 1);
      toast({
        title: 'به سبد خرید اضافه شد',
        description: product.name,
      });
    } catch {
      toast({
        title: 'خطا در افزودن به سبد خرید',
        description: 'لطفاً دوباره تلاش کنید.',
        variant: 'destructive',
      });
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    stop(e);
    if (onToggleFavorite) {
      onToggleFavorite(product);
      return;
    }
    toggleWishlist(product);
    toast({
      title: isWishlisted ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد',
      description: product.name,
    });
  };

  return (
    <article
      itemScope
      itemType="https://schema.org/Product"
      onClick={goToProduct}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToProduct();
        }
      }}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white cursor-pointer select-none',
        'border border-slate-200/80 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]',
        'transition-all duration-300 ease-out',
        'hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_18px_36px_-14px_rgba(15,23,42,0.16)]',
        'active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
        variant === 'special' &&
          'border-primary/20 shadow-[0_6px_22px_-10px_hsl(var(--primary)/0.2)] hover:border-primary/40',
      )}
    >
      <meta itemProp="sku" content={String(product.id)} />
      <meta itemProp="category" content={product.category} />
      {product.brand && <meta itemProp="brand" content={product.brand} />}

      {/* Clean Product Stage */}
      <div className="relative aspect-square overflow-hidden bg-[#F7F8FA]">
        <img
          src={toImageSrc(product.image)}
          alt={`${product.name}${product.brand ? ` - ${product.brand}` : ''}`}
          loading="lazy"
          decoding="async"
          itemProp="image"
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]',
            isOutOfStock && 'opacity-65 grayscale-[30%]',
          )}
        />

        {/* Single minimalist status badge (top-right) */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
          {isDiscount && computedDiscountPct && computedDiscountPct > 0 && (
            <span className="inline-flex items-center rounded-full bg-rose-600 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-tight text-white shadow-sm tabular-nums">
              {computedDiscountPct.toLocaleString('fa-IR')}٪-
            </span>
          )}
          {showNewBadge && (
            <span className="inline-flex items-center rounded-full bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
              جدید
            </span>
          )}
        </div>

        {/* Single clean wishlist toggle (always accessible on touch, crisp on desktop hover) */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
          className={cn(
            'absolute top-2.5 left-2.5 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full',
            'border border-black/5 bg-white/90 backdrop-blur-sm shadow-sm',
            'transition-all duration-200 hover:scale-105 hover:bg-white active:scale-95',
            isWishlisted
              ? 'opacity-100 text-rose-500'
              : 'opacity-90 sm:opacity-0 sm:group-hover:opacity-100 text-slate-500 hover:text-rose-500',
          )}
        >
          <Heart className={cn('h-3.5 w-3.5 sm:h-4 sm:w-4', isWishlisted && 'fill-rose-500 text-rose-500')} />
        </button>
      </div>

      {/* Refined Enterprise Card Body */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        {/* Subtle Brand + Rating Meta Row */}
        {(product.brand || hasRating) && (
          <div className="mb-1 flex items-center justify-between gap-2 min-h-[16px]">
            <span className="truncate text-[10px] sm:text-[11px] font-medium text-slate-400">
              {product.brand || ''}
            </span>
            {hasRating && (
              <div
                className="flex items-center gap-0.5 shrink-0 text-[10px] sm:text-[11px] font-semibold text-slate-600 tabular-nums"
                itemProp="aggregateRating"
                itemScope
                itemType="https://schema.org/AggregateRating"
              >
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span itemProp="ratingValue">{product.rating.toFixed(1)}</span>
                {typeof product.reviewCount === 'number' && product.reviewCount > 0 && (
                  <meta itemProp="reviewCount" content={String(product.reviewCount)} />
                )}
              </div>
            )}
          </div>
        )}

        {/* Product Title */}
        <h3
          itemProp="name"
          className="line-clamp-2 min-h-[2.35rem] sm:min-h-[2.6rem] text-[11.5px] sm:text-[13px] font-semibold leading-[1.6] text-slate-800 transition-colors duration-200 group-hover:text-primary"
        >
          {product.name}
        </h3>

        {/* Price + Quiet Primary Action */}
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-2.5">
          <div
            className="min-w-0 text-right"
            itemProp="offers"
            itemScope
            itemType="https://schema.org/Offer"
          >
            <meta itemProp="priceCurrency" content="IRR" />
            <meta itemProp="price" content={String(finalPrice)} />
            <link
              itemProp="availability"
              href={isOutOfStock ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock'}
            />

            {isOutOfStock ? (
              <span className="text-xs font-semibold text-slate-400">ناموجود</span>
            ) : (
              <>
                {isDiscount && (
                  <span className="block text-[10px] sm:text-[11px] text-slate-400 line-through leading-tight tabular-nums">
                    {product.price.toLocaleString('fa-IR')}
                  </span>
                )}
                <div className="flex items-baseline gap-1">
                  <span className="text-[13px] sm:text-[15px] font-extrabold tracking-tight text-slate-950 leading-none tabular-nums">
                    {finalPrice.toLocaleString('fa-IR')}
                  </span>
                  <span className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-500">
                    تومان
                  </span>
                </div>
              </>
            )}
          </div>

          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleAddToBasket}
              aria-label="افزودن به سبد خرید"
              className={cn(
                'flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl',
                'bg-slate-100/90 text-slate-700 transition-all duration-200',
                'group-hover:bg-primary group-hover:text-white group-hover:shadow-sm',
                'hover:brightness-95 active:scale-95',
              )}
            >
              <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default memo(ProductCard);
