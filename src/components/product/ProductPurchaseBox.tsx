import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Heart, Share, Store, Package } from 'lucide-react';
import { Product } from '@/types/product';
import { useToast } from "@/hooks/use-toast";
import { useBasketStore } from '@/store/basketStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { cn } from '@/lib/utils';

interface ProductPurchaseBoxProps {
  product: Product;
}

const ProductPurchaseBox: React.FC<ProductPurchaseBoxProps> = ({ product }) => {
  const { toast } = useToast();
  const addToBasket = useBasketStore(state => state.addItem);
  const wishlistItems = useWishlistStore(state => state.items);
  const toggleWishlist = useWishlistStore(state => state.toggleItem);
  const [quantity, setQuantity] = useState(1);

  const isWishlisted = wishlistItems.some(i => i.id === product.id);
  const maxQuantity = product.stockQuantity && product.stockQuantity > 0 ? product.stockQuantity : 99;

  const handleAddToBasket = () => {
    addToBasket(product, quantity);
    toast({
      title: "به سبد خرید افزوده شد",
      description: `${product.name} با موفقیت به سبد خرید شما افزوده شد.`,
    });
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product);
    toast({
      title: isWishlisted ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast({ title: "لینک محصول کپی شد", description: url });
    } catch {
      /* user cancelled share */
    }
  };

  return (
    <div className="lg:col-span-3" dir="rtl">
      <Card className="p-4 md:p-6 sticky top-4 border border-border shadow-md ring-1 ring-black/5 rounded-2xl">
        <div className="space-y-6">
          {/* Seller Info */}
          <div className="flex items-center justify-between text-xs md:text-sm">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Store className="h-4 w-4" />
              فروشنده
            </span>
            <div className="flex items-center gap-2">
              <span className="font-medium">{product.supplierName || 'bazarAzad'}</span>
              <Badge variant="secondary" className="text-[10px] md:text-xs">رسمی</Badge>
            </div>
          </div>

          {typeof product.stockQuantity === 'number' && (
            <div className="flex items-center justify-between text-xs md:text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Package className="h-4 w-4" />
                موجودی
              </span>
              <span className={cn('font-medium', product.stockQuantity > 0 ? 'text-emerald-600' : 'text-destructive')}>
                {product.stockQuantity > 0 ? `${product.stockQuantity} عدد در انبار` : 'ناموجود'}
              </span>
            </div>
          )}

          <Separator />

          {/* Price */}
          <div className="space-y-3 text-right">
            {product.discountPrice ? (
              <>
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="text-[10px] md:text-xs">
                    {product.discountPercentage}٪
                  </Badge>
                  <span className="text-xs md:text-sm text-muted-foreground line-through">
                    {product.price.toLocaleString()}
                  </span>
                </div>
                <div className="text-xl md:text-2xl font-semibold md:font-bold text-right">
                  {product.discountPrice.toLocaleString()}
                  <span className="text-xs md:text-sm font-normal text-muted-foreground mr-1">تومان</span>
                </div>
              </>
            ) : (
              <div className="text-xl md:text-2xl font-semibold md:font-bold text-right">
                {product.price.toLocaleString()}
                <span className="text-xs md:text-sm font-normal text-muted-foreground mr-1">تومان</span>
              </div>
            )}
          </div>

          {/* Quantity */}
          <div className="flex items-center justify-between">
            <span className="text-xs md:text-sm text-muted-foreground">تعداد</span>
            <div className="flex items-center border rounded-lg">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
              >
                <span>-</span>
              </Button>
              <span className="px-3 text-xs md:text-sm">{quantity}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8"
                onClick={() => quantity < maxQuantity && setQuantity(quantity + 1)}
              >
                <span>+</span>
              </Button>
            </div>
          </div>
          
          {/* Add to Cart */}
          <Button 
            className="w-full h-11 md:h-12 text-sm md:text-base"
            onClick={handleAddToBasket}
            disabled={product.stockQuantity === 0}
          >
            <ShoppingCart className="h-5 w-5 ml-2" />
            {product.stockQuantity === 0 ? 'ناموجود' : 'افزودن به سبد خرید'}
          </Button>
          
          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-9 md:h-10"
              onClick={handleToggleWishlist}
              aria-label="افزودن به علاقه‌مندی"
            >
              <Heart className={cn('h-4 w-4', isWishlisted && 'fill-red-500 text-red-500')} />
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-9 md:h-10"
              onClick={handleShare}
              aria-label="اشتراک‌گذاری"
            >
              <Share className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProductPurchaseBox;
