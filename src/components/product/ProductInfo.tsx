
import React from 'react';
import { Star, Heart, Share, ShoppingCart, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Product } from '@/types/product';

interface ProductInfoProps {
  product: Product;
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  const { toast } = useToast();
  const [quantity, setQuantity] = React.useState(1);

  const handleQuantityChange = (action: 'increase' | 'decrease') => {
    if (action === 'increase') {
      setQuantity(prev => prev + 1);
    } else if (action === 'decrease' && quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    toast({
      title: "به سبد خرید افزوده شد",
      description: `${product.name} با موفقیت به سبد خرید شما افزوده شد.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-right mb-2">{product.name}</h1>
        
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center">
            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
            <span className="text-sm text-gray-600 mr-1">{product.rating}</span>
          </div>
          <span className="text-gray-400">|</span>
          <span className="text-sm text-gray-600">۱۲۳ دیدگاه</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>برند:</span>
          <span className="text-primary">ایسوس</span>
        </div>
      </div>
      
      <div className="border-t pt-6">
        <div className="flex justify-between items-start mb-6">
          {product.discountPrice ? (
            <div className="space-y-2">
              <span className="text-2xl font-bold text-primary">
                {product.discountPrice.toLocaleString()} تومان
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 line-through">
                  {product.price.toLocaleString()} تومان
                </span>
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
                  {product.discountPercentage}٪ تخفیف
                </span>
              </div>
            </div>
          ) : (
            <span className="text-2xl font-bold">
              {product.price.toLocaleString()} تومان
            </span>
          )}
          
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="h-10 w-10">
              <Share className="h-5 w-5" />
            </Button>
            <Button variant="outline" size="icon" className="h-10 w-10">
              <Heart className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-700">انتخاب رنگ:</h3>
          <div className="flex gap-2">
            <div className="h-8 w-8 rounded-full bg-black ring-2 ring-offset-2 ring-primary cursor-pointer"></div>
            <div className="h-8 w-8 rounded-full bg-blue-600 cursor-pointer"></div>
            <div className="h-8 w-8 rounded-full bg-gray-300 cursor-pointer"></div>
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-700">تعداد:</h3>
          <div className="flex items-center border rounded-lg w-32">
            <Button 
              variant="ghost" 
              size="icon"
              className="h-10 w-10" 
              onClick={() => handleQuantityChange('decrease')}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="flex-1 text-center">{quantity}</span>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-10 w-10"
              onClick={() => handleQuantityChange('increase')}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <Button className="w-full h-12 text-base" onClick={handleAddToCart}>
          <ShoppingCart className="h-5 w-5 ml-2" />
          افزودن به سبد خرید
        </Button>
      </div>
      
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">فروشنده:</div>
            <div className="font-medium">پارسی‌بازار</div>
          </div>
          <div className="flex justify-between items-center mt-3">
            <div className="text-sm text-gray-500">گارانتی:</div>
            <div>۱۸ ماه گارانتی</div>
          </div>
          <div className="flex justify-between items-center mt-3">
            <div className="text-sm text-gray-500">ارسال:</div>
            <div className="text-green-600">ارسال رایگان</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductInfo;
