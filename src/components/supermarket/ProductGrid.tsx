
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { useBasketStore } from '@/store/basketStore';

interface ProductGridProps {
  product: Product;
}

const ProductGrid: React.FC<ProductGridProps> = ({ product }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(product.isFavorite || false);
  const addToBasket = useBasketStore((state) => state.addItem);
  
  const isDiscount = product.discountPrice && product.discountPrice < product.price;
  
  const handleAddToBasket = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToBasket(product, quantity);
    
    toast({
      title: "محصول به سبد خرید اضافه شد",
      description: `${product.name} با موفقیت به سبد خرید افزوده شد.`,
    });
  };
  
  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    
    // Update the product's isFavorite property
    product.isFavorite = !isFavorite;
    
    toast({
      title: isFavorite ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };
  
  const handleProductClick = () => {
    console.log("Navigating to product:", product.id);
    navigate(`/product/${product.id}`);
  };
  
  const handleQuantityChange = (increment: boolean) => {
    setQuantity(prev => {
      if (increment) {
        return prev + 1;
      } else {
        return prev > 1 ? prev - 1 : 1;
      }
    });
  };
  
  return (
    <Card className="h-full group transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
          onClick={handleProductClick}
        />
        
        <div className="absolute top-2 right-2 flex flex-col gap-2">
          {product.isNew && (
            <Badge className="bg-green-500">جدید</Badge>
          )}
          {isDiscount && product.discountPercentage && (
            <Badge variant="destructive">{product.discountPercentage}٪-</Badge>
          )}
        </div>
        
        <Button 
          variant="outline"
          size="icon"
          className="absolute top-2 left-2 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm"
          onClick={handleToggleFavorite}
        >
          <Heart className={cn(
            "h-4 w-4 transition-colors",
            isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
          )} />
        </Button>
      </div>
      
      <CardContent className="p-3 md:p-4">
        <h3 
          className="font-medium line-clamp-2 text-sm md:text-base cursor-pointer hover:text-primary transition-colors mb-2"
          onClick={handleProductClick}
        >
          {product.name}
        </h3>
        
        <div className="flex items-end justify-between mt-auto">
          <div className="flex-grow">
            {isDiscount ? (
              <div className="space-y-1">
                <div className="text-xs text-gray-500 line-through">
                  {product.price.toLocaleString()} تومان
                </div>
                <div className="text-sm font-bold text-primary">
                  {product.discountPrice?.toLocaleString()} تومان
                </div>
              </div>
            ) : (
              <div className="text-sm font-bold text-gray-800">
                {product.price.toLocaleString()} تومان
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            <Button 
              size="icon" 
              variant="outline" 
              className="h-8 w-8 rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                handleQuantityChange(false);
              }}
            >
              <span className="text-sm">-</span>
            </Button>
            <span className="text-sm font-medium w-6 text-center">{quantity}</span>
            <Button 
              size="icon" 
              variant="outline" 
              className="h-8 w-8 rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                handleQuantityChange(true);
              }}
            >
              <span className="text-sm">+</span>
            </Button>
          </div>
        </div>
        
        <Button 
          className="w-full mt-3 gap-2"
          onClick={handleAddToBasket}
        >
          <ShoppingCart className="h-4 w-4" />
          افزودن به سبد
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProductGrid;
