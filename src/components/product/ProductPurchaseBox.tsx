
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Heart, Share } from 'lucide-react';
import { Product } from '@/types/product';
import { useToast } from "@/hooks/use-toast";
import { useBasketStore } from '@/store/basketStore';

interface ProductPurchaseBoxProps {
  product: Product;
}

const ProductPurchaseBox: React.FC<ProductPurchaseBoxProps> = ({ product }) => {
  const { toast } = useToast();
  const addToBasket = useBasketStore(state => state.addItem);
  const [quantity, setQuantity] = useState(1);

  const handleAddToBasket = () => {
    addToBasket(product, quantity);
    toast({
      title: "به سبد خرید افزوده شد",
      description: `${product.name} با موفقیت به سبد خرید شما افزوده شد.`,
    });
  };

  return (
    <div className="lg:col-span-3" dir="rtl">
      <Card className="p-4 md:p-6 sticky top-4">
        <div className="space-y-6">
          {/* Seller Info */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">فروشنده</span>
            <div className="flex items-center gap-2">
              <span className="font-medium">دیجی‌کالا</span>
              <Badge variant="secondary" className="text-xs">رسمی</Badge>
            </div>
          </div>

          <Separator />

          {/* Price */}
          <div className="space-y-3 text-right">
            {product.discountPrice ? (
              <>
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="text-xs">
                    {product.discountPercentage}٪
                  </Badge>
                  <span className="text-sm text-gray-500 line-through">
                    {product.price.toLocaleString()}
                  </span>
                </div>
                <div className="text-2xl font-bold text-right">
                  {product.discountPrice.toLocaleString()}
                  <span className="text-sm font-normal text-gray-600 mr-1">تومان</span>
                </div>
              </>
            ) : (
              <div className="text-2xl font-bold text-right">
                {product.price.toLocaleString()}
                <span className="text-sm font-normal text-gray-600 mr-1">تومان</span>
              </div>
            )}
          </div>

          
          {/* Quantity */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">تعداد</span>
            <div className="flex items-center border rounded-lg">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
              >
                <span>-</span>
              </Button>
              <span className="px-3 text-sm">{quantity}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8"
                onClick={() => setQuantity(quantity + 1)}
              >
                <span>+</span>
              </Button>
            </div>
          </div>
          
          {/* Add to Cart */}
          <Button 
            className="w-full h-12 text-base"
            onClick={handleAddToBasket}
          >
            <ShoppingCart className="h-5 w-5 ml-2" />
            افزودن به سبد خرید
          </Button>
          
          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" size="icon" className="flex-1 h-10">
              <Heart className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="flex-1 h-10">
              <Share className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProductPurchaseBox;
