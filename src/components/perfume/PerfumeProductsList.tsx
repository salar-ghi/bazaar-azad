import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { Product } from '@/types/product';
import { Link } from 'react-router-dom';
import { useBasketStore } from '@/store/basketStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useToast } from '@/hooks/use-toast';
import { toImageSrc } from '@/lib/base64';
import { cn } from '@/lib/utils';
import { prefetchProduct } from '@/lib/route-prefetch';

interface PerfumeProductsListProps {
  products: Product[];
}

const PerfumeProductsList: React.FC<PerfumeProductsListProps> = ({ products }) => {
  const queryClient = useQueryClient();
  const addToBasket = useBasketStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const { toast } = useToast();

  const handleAddToBasket = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToBasket(product, 1);
    toast({
      title: 'به سبد خرید اضافه شد',
      description: product.name,
    });
  };

  const handleWishlist = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
      {products.map((product) => {
        const isDiscount = product.discountPrice && product.discountPrice < product.price;
        const isSaved = wishlistItems?.some((i: Product) => i.id === product.id);

        return (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            onMouseEnter={() => prefetchProduct(queryClient, product.id)}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-purple-100/80 bg-white/90 shadow-[0_1px_2px_rgba(76,29,149,0.06)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-[0_18px_40px_-18px_rgba(124,58,237,0.45)]"
          >
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-purple-50 via-white to-pink-50">
              <img
                src={toImageSrc(product.image)}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute top-2 right-2 flex flex-col items-end gap-1.5">
                {isDiscount && product.discountPercentage && (
                  <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                    {product.discountPercentage}٪
                  </span>
                )}
                {product.isNew && (
                  <span className="rounded-full border border-purple-200 bg-white/90 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                    جدید
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => handleWishlist(product, e)}
                aria-label="افزودن به علاقه‌مندی‌ها"
                className="absolute top-2 left-2 rounded-full border border-purple-100 bg-white/85 p-1.5 shadow-sm backdrop-blur transition hover:scale-105"
              >
                <Heart
                  className={cn(
                    'h-3.5 w-3.5 transition-colors',
                    isSaved ? 'fill-rose-500 text-rose-500' : 'text-purple-900/50',
                  )}
                />
              </button>

              <div className="absolute inset-x-2 bottom-2 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <Button
                  onClick={(e) => handleAddToBasket(product, e)}
                  size="sm"
                  className="h-8 w-full rounded-xl bg-purple-900/90 text-[11px] font-bold text-white backdrop-blur hover:bg-purple-900"
                >
                  <ShoppingCart className="ml-1.5 h-3.5 w-3.5" />
                  افزودن به سبد
                </Button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-bold uppercase tracking-wide text-purple-700/70">
                  {product.brand || 'اورجینال'}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {product.rating}
                </span>
              </div>

              <h3 className="line-clamp-2 text-right text-[12px] font-semibold leading-5 text-purple-950 md:text-[13px]">
                {product.name}
              </h3>

              {(product.specifications?.['جنسیت'] || product.specs?.['جنسیت'] || product.specifications?.['نوع عطر'] || product.specs?.['نوع عطر']) && (
                <div className="flex flex-wrap gap-1">
                  {(product.specifications?.['جنسیت'] || product.specs?.['جنسیت']) && (
                    <span className="rounded-md bg-purple-50 px-1.5 py-0.5 text-[10px] font-medium text-purple-700">
                      {product.specifications?.['جنسیت'] || product.specs?.['جنسیت']}
                    </span>
                  )}
                  {(product.specifications?.['نوع عطر'] || product.specs?.['نوع عطر']) && (
                    <span className="rounded-md bg-pink-50 px-1.5 py-0.5 text-[10px] font-medium text-pink-700">
                      {product.specifications?.['نوع عطر'] || product.specs?.['نوع عطر']}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-auto flex items-end justify-between border-t border-purple-50 pt-2">
                <div className="text-right">
                  {isDiscount && (
                    <span className="block text-[10px] text-purple-900/40 line-through">
                      {product.price.toLocaleString()}
                    </span>
                  )}
                  <span className="text-[13px] font-extrabold text-purple-950 md:text-sm">
                    {(product.discountPrice || product.price).toLocaleString()}
                    <span className="mr-1 text-[10px] font-medium text-purple-900/50">تومان</span>
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-emerald-600">موجود</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default PerfumeProductsList;
