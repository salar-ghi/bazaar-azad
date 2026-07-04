import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart, GitCompare, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { useBasketStore } from '@/store/basketStore';
import { toImageSrc } from '@/lib/base64';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'special';
  onToggleFavorite?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'default', onToggleFavorite }) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const addToBasket = useBasketStore((state) => state.addItem);
  const isDiscount = product.discountPrice && product.discountPrice < product.price;

  const goToProduct = () => navigate(`/product/${product.id}`);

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
    onToggleFavorite?.(product);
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
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToProduct();
        }
      }}
      className={cn(
        "group relative flex flex-col rounded-2xl overflow-hidden cursor-pointer",
        "bg-white/90 backdrop-blur-sm ring-1 ring-gray-200/70",
        "shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]",
        "transition-all duration-500 ease-out",
        "hover:-translate-y-1.5 hover:ring-primary/30 hover:shadow-[0_20px_40px_-15px_rgba(15,23,42,0.18)]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        variant === 'special' && "ring-2 ring-primary/30"
      )}
    >
      <meta itemProp="sku" content={String(product.id)} />
      <meta itemProp="category" content={product.category} />
      {product.brand && <meta itemProp="brand" content={product.brand} />}

      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
        <img
          src={toImageSrc(product.image)}
          alt={`${product.name}${product.brand ? ` - ${product.brand}` : ''}`}
          loading="lazy"
          itemProp="image"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
        />

        {/* Soft vignette on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="inline-flex items-center bg-white/95 backdrop-blur text-primary text-[10px] font-bold px-2.5 py-1 rounded-md shadow-sm ring-1 ring-primary/20 uppercase tracking-wider">
              جدید
            </span>
          )}
          {isDiscount && product.discountPercentage && (
            <span className="inline-flex items-center bg-gradient-to-l from-rose-500 to-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">
              {product.discountPercentage}٪-
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <button
            onClick={handleToggleFavorite}
            aria-label="افزودن به علاقه‌مندی"
            className="h-9 w-9 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center hover:bg-white hover:scale-110 transition"
          >
            <Heart className={cn("h-4 w-4", product.isFavorite ? "fill-red-500 text-red-500" : "text-gray-700")} />
          </button>
          <button
            onClick={handleCompareClick}
            aria-label="مقایسه"
            className="h-9 w-9 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center hover:bg-white hover:scale-110 transition"
          >
            <GitCompare className="h-4 w-4 text-gray-700" />
          </button>
          <Link
            to={`/product/${product.id}`}
            onClick={(e) => e.stopPropagation()}
            aria-label="مشاهده سریع"
            className="h-9 w-9 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center hover:bg-white hover:scale-110 transition"
          >
            <Eye className="h-4 w-4 text-gray-700" />
          </Link>
        </div>

        {/* Add to cart on hover */}
        <div className="absolute inset-x-3 bottom-3 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
          <Button
            onClick={handleAddToBasket}
            className="w-full h-10 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-medium shadow-lg text-xs"
          >
            <ShoppingCart className="h-4 w-4 ml-2" />
            افزودن به سبد
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-grow gap-2.5">
        {product.brand && (
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
            {product.brand}
          </span>
        )}

        <h3
          itemProp="name"
          className="text-sm font-semibold text-gray-900 line-clamp-2 leading-relaxed group-hover:text-primary transition-colors min-h-[2.5rem]"
        >
          {product.name}
        </h3>

        <div
          className="flex items-center gap-1"
          itemProp="aggregateRating"
          itemScope
          itemType="https://schema.org/AggregateRating"
        >
          <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
          <span className="text-xs font-medium text-gray-700" itemProp="ratingValue">{product.rating}</span>
          <meta itemProp="reviewCount" content={String(product.reviewCount ?? 10)} />
          <span className="text-[11px] text-gray-400">({product.reviewCount ?? 10})</span>
        </div>

        <div className="mt-auto pt-3 border-t border-dashed border-gray-200 flex items-end justify-between">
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
                <span className="text-[11px] text-gray-400 line-through block leading-none mb-1">
                  {product.price.toLocaleString()}
                </span>
                <span className="text-base font-extrabold text-gray-900 block leading-none">
                  {product.discountPrice?.toLocaleString()}
                  <span className="text-[10px] font-medium text-gray-500 mr-1">تومان</span>
                </span>
              </>
            ) : (
              <span className="text-base font-extrabold text-gray-900 block leading-none">
                {product.price.toLocaleString()}
                <span className="text-[10px] font-medium text-gray-500 mr-1">تومان</span>
              </span>
            )}
          </div>

          <button
            onClick={handleAddToBasket}
            aria-label="افزودن سریع"
            className="h-9 w-9 rounded-xl bg-primary/10 hover:bg-primary hover:text-white text-primary flex items-center justify-center transition-all duration-300 hover:scale-105"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
