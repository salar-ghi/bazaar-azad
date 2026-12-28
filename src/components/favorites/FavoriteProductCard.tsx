import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GitCompare, HeartOff, ShoppingCart } from 'lucide-react';
import { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';
import { isMockProduct } from '@/lib/mock-guard';
import { isProductOutOfStock } from '@/lib/category-mappers';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';

interface FavoriteProductCardProps {
  product: Product;
  handleToggleFavorite: (product: Product) => void;
  handleToggleCompare: (productId: number) => void;
  isSelected: boolean;
  viewType: 'grid' | 'list';
}

const FavoriteProductCard: React.FC<FavoriteProductCardProps> = ({
  product,
  handleToggleFavorite,
  handleToggleCompare,
  isSelected,
  viewType,
}) => {
  const addItem = useBasketStore((state) => state.addItem);
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);

  if (isMockProduct(product)) return null;

  const isOutOfStock = isProductOutOfStock(product);
  const originalPrice =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : product.price;
  const hasDiscount = Boolean(
    product.discountPrice &&
      product.discountPrice > 0 &&
      product.discountPrice < originalPrice,
  );
  const primaryPrice = hasDiscount ? product.discountPrice! : product.price;
  const displayOriginal = originalPrice > primaryPrice ? originalPrice : undefined;
  const discountPct =
    product.discountPercentage ??
    product.discount ??
    (displayOriginal && primaryPrice > 0
      ? Math.round(((displayOriginal - primaryPrice) / displayOriginal) * 100)
      : undefined);

  const handleAddToCart = async () => {
    if (isOutOfStock || adding) return;
    setAdding(true);
    try {
      await addItem(product, 1);
      toast({
        title: 'به سبد خرید اضافه شد',
        description: product.name,
      });
    } catch (error) {
      toast({
        title: 'خطا در افزودن به سبد خرید',
        description: formatBasketErrorMessage(error),
        variant: 'destructive',
      });
    } finally {
      setAdding(false);
    }
  };

  if (viewType === 'list') {
    return (
      <Card className="overflow-hidden group transition-all duration-300 hover:shadow-md border-slate-200/80 rounded-2xl">
        <div className="flex flex-col sm:flex-row">
          <Link
            to={`/product/${product.id}`}
            className="relative aspect-square sm:w-40 md:w-44 shrink-0 bg-white overflow-hidden"
          >
            <img
              src={toImageSrc(product.thumbnailUrl || product.image)}
              alt={product.name}
              width={200}
              height={200}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain p-2.5 sm:p-3 bg-white transition-transform duration-300 group-hover:scale-105"
            />

            {discountPct && discountPct > 0 && (
              <Badge className="absolute top-2 right-2 bg-rose-500 text-[10px] px-2 py-0.5 border-0">
                {discountPct.toLocaleString('fa-IR')}٪-
              </Badge>
            )}

            {product.isNew && (
              <Badge className="absolute top-2 left-2 bg-emerald-600 text-[10px] px-2 py-0.5 border-0">
                جدید
              </Badge>
            )}
          </Link>

          <CardContent className="flex flex-col flex-grow p-3.5 sm:p-4">
            <div className="mb-2">
              <Link
                to={`/product/${product.id}`}
                className="text-xs sm:text-sm font-medium leading-5 line-clamp-2 hover:text-primary transition-colors"
              >
                {product.name}
              </Link>
              {(product.introSummary || product.description) && (
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 line-clamp-2">
                  {product.introSummary || product.description}
                </p>
              )}
            </div>

            <div className="mt-auto flex flex-wrap justify-between items-end gap-3 pt-3 border-t border-slate-100">
              <div>
                {displayOriginal && (
                  <div className="text-[11px] text-muted-foreground line-through tabular-nums">
                    {displayOriginal.toLocaleString('fa-IR')} تومان
                  </div>
                )}
                {isOutOfStock ? (
                  <div className="text-xs font-semibold text-muted-foreground">ناموجود</div>
                ) : (
                  <div className="text-sm sm:text-base font-bold text-primary tabular-nums">
                    {primaryPrice.toLocaleString('fa-IR')}{' '}
                    <span className="text-[11px] font-normal text-muted-foreground">تومان</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  className="h-8 sm:h-9 px-3 text-xs gap-1.5"
                  disabled={isOutOfStock || adding}
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{isOutOfStock ? 'ناموجود' : 'افزودن به سبد'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="حذف از علاقه‌مندی‌ها"
                  className="h-8 w-8 sm:h-9 sm:w-9"
                  onClick={() => handleToggleFavorite(product)}
                >
                  <HeartOff className="h-4 w-4 text-rose-500" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="مقایسه محصول"
                  className={cn('h-8 w-8 sm:h-9 sm:w-9', isSelected && 'bg-primary/10 border-primary/40')}
                  onClick={() => handleToggleCompare(product.id)}
                >
                  <GitCompare className={cn('h-4 w-4', isSelected ? 'text-primary' : 'text-muted-foreground')} />
                </Button>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden group flex flex-col h-full transition-all duration-300 hover:shadow-md border-slate-200/80 rounded-2xl">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-square bg-white overflow-hidden block"
      >
        <img
          src={toImageSrc(product.thumbnailUrl || product.image)}
          alt={product.name}
          width={320}
          height={320}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain p-2.5 sm:p-3 bg-white transition-transform duration-300 group-hover:scale-105"
        />

        {discountPct && discountPct > 0 && (
          <Badge className="absolute top-2 right-2 bg-rose-500 text-[10px] px-2 py-0.5 border-0">
            {discountPct.toLocaleString('fa-IR')}٪-
          </Badge>
        )}

        {product.isNew && (
          <Badge className="absolute top-2 left-2 bg-emerald-600 text-[10px] px-2 py-0.5 border-0">
            جدید
          </Badge>
        )}
      </Link>

      <CardContent className="p-2.5 sm:p-3.5 flex flex-col flex-grow">
        <Link
          to={`/product/${product.id}`}
          className="text-xs sm:text-sm font-medium leading-5 line-clamp-2 min-h-[2.5rem] hover:text-primary transition-colors mb-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto space-y-2.5">
          <div className="min-h-[2.25rem] flex flex-col justify-end">
            {displayOriginal && !isOutOfStock && (
              <div className="text-[11px] text-muted-foreground line-through tabular-nums">
                {displayOriginal.toLocaleString('fa-IR')} تومان
              </div>
            )}
            {isOutOfStock ? (
              <div className="text-xs font-semibold text-muted-foreground">ناموجود</div>
            ) : (
              <div className="text-sm sm:text-base font-bold text-primary tabular-nums">
                {primaryPrice.toLocaleString('fa-IR')}{' '}
                <span className="text-[10px] sm:text-[11px] font-normal text-muted-foreground">تومان</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 pt-2 border-t border-slate-100">
            <Button
              type="button"
              size="sm"
              className="flex-1 h-8 sm:h-9 text-xs gap-1 px-2"
              disabled={isOutOfStock || adding}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{isOutOfStock ? 'ناموجود' : 'افزودن به سبد'}</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="حذف از علاقه‌مندی‌ها"
              className="h-8 w-8 shrink-0"
              onClick={() => handleToggleFavorite(product)}
            >
              <HeartOff className="h-4 w-4 text-rose-500" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="مقایسه محصول"
              className={cn('h-8 w-8 shrink-0', isSelected && 'bg-primary/10')}
              onClick={() => handleToggleCompare(product.id)}
            >
              <GitCompare className={cn('h-4 w-4', isSelected ? 'text-primary' : 'text-muted-foreground')} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FavoriteProductCard;
