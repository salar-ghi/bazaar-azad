import React, { memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Heart, Star, ShoppingCart, GitCompare, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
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

const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'default', onToggleFavorite }) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToBasket = useBasketStore((state) => state.addItem);
  // Fine-grained boolean selector avoids re-rendering every card when one item's wishlist state changes.
  const isInWishlistStore = useWishlistStore((state) =>
    state.items.some((i) => i.id === product.id),
  );
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const isDiscount = product.discountPrice && product.discountPrice < product.price;
  const isWishlisted = isInWishlistStore || product.isFavorite;
  const showNewBadge = isNewProduct(product);

  const goToProduct = () => navigate(`/product/${product.id}`);
  const handlePrefetch = () => prefetchProduct(queryClient, product.id);

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAddToBasket = (e: React.MouseEvent) => {
    stop(e);
    addToBasket(product, 1);
    toast({
      title: "به سبد خرید اضافه شد",
      description: product.name,
    });
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    stop(e);
    if (onToggleFavorite) {
      onToggleFavorite(product);
      return;
    }
    toggleWishlist(product);
    toast({
      title: isWishlisted ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    stop(e);
    navigate(`/compare?ids=${product.id}`);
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
        "group relative flex flex-col rounded-xl overflow-hidden cursor-pointer",
        "bg-white/80 backdrop-blur-md ring-1 ring-white/60",
        "shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)]",
        "transition-all duration-500 ease-out",
        "hover:-translate-y-2 hover:ring-primary/40 hover:shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        variant === 'special' && "ring-2 ring-primary/20 bg-gradient-to-b from-white/90 to-primary/[0.03]"
      )}
    >
      <meta itemProp="sku" content={String(product.id)} />
      <meta itemProp="category" content={product.category} />
      {product.brand && <meta itemProp="brand" content={product.brand} />}

      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
        <img
          src={toImageSrc(product.image)}
          alt={`${product.name}${product.brand ? ` - ${product.brand}` : ''}`}
          loading="lazy"
          decoding="async"
          itemProp="image"
          className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.12] group-hover:rotate-1"
        />

        {/* Soft vignette on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Badges */}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {showNewBadge && (
            <span className="inline-flex items-center bg-gradient-to-l from-emerald-500 to-teal-500 text-white text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm uppercase tracking-wider">
              جدید
            </span>
          )}
          {isDiscount && product.discountPercentage && (
            <span className="inline-flex items-center bg-gradient-to-l from-rose-500 to-red-500 text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
              {product.discountPercentage}٪-
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 opacity-0 -translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 delay-75">
          <button
            onClick={handleToggleFavorite}
            aria-label="افزودن به علاقه‌مندی"
            className="h-8 w-8 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center hover:bg-white hover:scale-110 transition hover:text-rose-500"
          >
            <Heart className={cn("h-3.5 w-3.5", isWishlisted ? "fill-red-500 text-red-500" : "text-gray-700")} />
          </button>
          <button
            onClick={handleCompareClick}
            aria-label="مقایسه"
            className="h-8 w-8 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center hover:bg-white hover:scale-110 transition hover:text-primary"
          >
            <GitCompare className="h-3.5 w-3.5 text-gray-700" />
          </button>
          <Link
            to={`/product/${product.id}`}
            onClick={(e) => e.stopPropagation()}
            aria-label="مشاهده سریع"
            className="h-8 w-8 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center hover:bg-white hover:scale-110 transition hover:text-primary"
          >
            <Eye className="h-3.5 w-3.5 text-gray-700" />
          </Link>
        </div>

        {/* Add to cart on hover */}
        <div className="absolute inset-x-2 bottom-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
          <Button
            onClick={handleAddToBasket}
            className="w-full h-9 rounded-lg bg-gray-900 hover:bg-gray-800 text-white font-medium shadow-lg text-[10px] sm:text-[11px]"
          >
            <ShoppingCart className="h-3.5 w-3.5 ml-1.5" />
            افزودن به سبد
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="p-3 flex flex-col flex-grow gap-1.5">
        {product.brand && (
          <span className="text-[8px] sm:text-[9px] font-bold text-primary/80 uppercase tracking-widest">
            {product.brand}
          </span>
        )}

        <h3
          itemProp="name"
          className="text-[11px] sm:text-xs font-medium sm:font-bold text-gray-900 line-clamp-2 leading-relaxed group-hover:text-primary transition-colors min-h-[2rem]"
        >
          {product.name}
        </h3>

        <div
          className="flex items-center gap-1"
          itemProp="aggregateRating"
          itemScope
          itemType="https://schema.org/AggregateRating"
        >
          <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
          <span className="text-[9px] sm:text-[10px] font-semibold text-gray-700" itemProp="ratingValue">{product.rating}</span>
          <meta itemProp="reviewCount" content={String(product.reviewCount ?? 10)} />
          <span className="text-[8px] sm:text-[9px] text-gray-400">({product.reviewCount ?? 10})</span>
        </div>

        <div className="mt-auto pt-2 border-t border-dashed border-gray-200 flex items-end justify-between">
          <div
            className="text-right"
            itemProp="offers"
            itemScope
            itemType="https://schema.org/Offer"
          >
            <meta itemProp="priceCurrency" content="IRR" />
            <meta itemProp="price" content={String(product.discountPrice ?? product.price)} />
            <link itemProp="availability" href="https://schema.org/InStock" />
            {isDiscount ? (
              <>
                <span className="text-[9px] sm:text-[10px] text-gray-400 line-through block leading-none mb-0.5">
                  {product.price.toLocaleString()}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-gray-900 block leading-none">
                  {product.discountPrice?.toLocaleString()}
                  <span className="text-[8px] sm:text-[9px] font-medium text-gray-500 mr-1">تومان</span>
                </span>
              </>
            ) : (
              <span className="text-xs sm:text-sm font-extrabold text-gray-900 block leading-none">
                {product.price.toLocaleString()}
                <span className="text-[8px] sm:text-[9px] font-medium text-gray-500 mr-1">تومان</span>
              </span>
            )}
          </div>

          <button
            onClick={handleAddToBasket}
            aria-label="افزودن سریع"
            className="h-8 w-8 rounded-lg bg-primary/10 hover:bg-primary hover:text-white text-primary flex items-center justify-center transition-all duration-300 hover:scale-105"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default memo(ProductCard);
