
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye, Sparkles, GitCompare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useCompareStore } from '@/store/compareStore';
import { toImageSrc } from '@/lib/base64';
import { isMockProduct } from '@/lib/mock-guard';


interface ProductGridProps {
  product: Product;
}

const ProductGrid: React.FC<ProductGridProps> = ({ product }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(product.isFavorite || false);
  const [isHovered, setIsHovered] = useState(false);
  const addToBasket = useBasketStore((state) => state.addItem);
  const { addItem: addToCompare, removeItem: removeFromCompare, isInCompare, canAdd } = useCompareStore();
  
  const inCompare = isInCompare(product.id);
  
  const isDiscount = product.discountPrice && product.discountPrice < product.price;

  if (isMockProduct(product)) return null;
  
  const handleAddToBasket = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await addToBasket(product, quantity);
      toast({
        title: "محصول به سبد خرید اضافه شد",
        description: `${product.name} با موفقیت به سبد خرید افزوده شد.`,
      });
    } catch (error) {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: formatBasketErrorMessage(error),
        variant: "destructive",
      });
    }
  };
  
  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    product.isFavorite = !isFavorite;
    
    toast({
      title: isFavorite ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };
  
  const handleProductClick = () => {
    navigate(`/product/${product.id}`);
  };
  
  const handleQuantityChange = (increment: boolean) => {
    setQuantity(prev => increment ? prev + 1 : prev > 1 ? prev - 1 : 1);
  };
  
  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (inCompare) {
      removeFromCompare(product.id);
      toast({
        title: "از مقایسه حذف شد",
        description: product.name,
      });
    } else {
      if (!canAdd(product)) {
        toast({
          title: "امکان افزودن وجود ندارد",
          description: "حداکثر ۴ محصول از یک دسته‌بندی قابل مقایسه است",
          variant: "destructive",
        });
        return;
      }
      
      addToCompare(product);
      toast({
        title: "به مقایسه اضافه شد",
        description: product.name,
      });
    }
  };
  
  return (
    <Card 
      className="group relative overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-white to-gray-50/50 rounded-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="relative aspect-[4/5] overflow-hidden">
        <img 
          src={toImageSrc(product.image)} 
          alt={product.name}
          className={cn(
            "w-full h-full object-cover transition-all duration-700 cursor-pointer",
            isHovered ? "scale-110 brightness-105" : "scale-100"
          )}
          onClick={handleProductClick}
        />
        
        {/* Dark gradient overlay for text */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {product.isNew && (
            <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-3 py-1 font-bold shadow-lg animate-pulse">
              <Sparkles className="w-3 h-3 ml-1" />
              جدید
            </Badge>
          )}
          {isDiscount && product.discountPercentage && (
            <Badge className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-3 py-1 font-bold shadow-lg">
              {product.discountPercentage}٪ تخفیف
            </Badge>
          )}
        </div>
        
        {/* Floating action buttons */}
        <div className={cn(
          "absolute top-3 left-3 flex flex-col gap-2 transition-all duration-300",
          isHovered ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
        )}>
          <Button 
            variant="secondary"
            size="icon"
            className={cn(
              "h-10 w-10 rounded-full backdrop-blur-md shadow-xl transition-all duration-300",
              isFavorite 
                ? "bg-rose-500 hover:bg-rose-600 text-white" 
                : "bg-white/90 hover:bg-white text-gray-700"
            )}
            onClick={handleToggleFavorite}
          >
            <Heart className={cn(
              "h-5 w-5 transition-transform",
              isFavorite && "fill-current scale-110"
            )} />
          </Button>
          <Button 
            variant="secondary"
            size="icon"
            className={cn(
              "h-10 w-10 rounded-full backdrop-blur-md shadow-xl transition-all duration-300",
              inCompare 
                ? "bg-primary hover:bg-primary/90 text-white" 
                : "bg-white/90 hover:bg-white text-gray-700"
            )}
            onClick={handleToggleCompare}
          >
            <GitCompare className="h-5 w-5" />
          </Button>
          <Button 
            variant="secondary"
            size="icon"
            className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md hover:bg-white shadow-xl text-gray-700"
            onClick={handleProductClick}
          >
            <Eye className="h-5 w-5" />
          </Button>
        </div>
        
        {/* Rating badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/70 backdrop-blur-md text-white px-2 py-1 rounded-full text-sm font-medium">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>{product.rating}</span>
        </div>
        
        {/* Quick add button on hover */}
        <div className={cn(
          "absolute bottom-3 right-3 left-16 transition-all duration-300",
          isHovered ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        )}>
          <Button 
            className="w-full bg-white/95 hover:bg-white text-gray-900 backdrop-blur-md shadow-xl rounded-full font-bold"
            onClick={handleAddToBasket}
          >
            <ShoppingCart className="h-4 w-4 ml-2" />
            خرید سریع
          </Button>
        </div>
      </div>
      
      <CardContent className="p-4 space-y-3">
        <h3 
          className="font-bold text-gray-900 line-clamp-2 text-sm leading-relaxed cursor-pointer hover:text-primary transition-colors"
          onClick={handleProductClick}
        >
          {product.name}
        </h3>
        
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            {isDiscount ? (
              <>
                <div className="text-xs text-gray-400 line-through">
                  {product.price.toLocaleString()} تومان
                </div>
                <div className="text-lg font-black bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  {product.discountPrice?.toLocaleString()} تومان
                </div>
              </>
            ) : (
              <div className="text-lg font-black text-gray-900">
                {product.price.toLocaleString()} تومان
              </div>
            )}
          </div>
          
          {/* Quantity controls */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-full p-1">
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-7 w-7 rounded-full hover:bg-white"
              onClick={(e) => {
                e.stopPropagation();
                handleQuantityChange(false);
              }}
            >
              <span className="text-base font-bold">−</span>
            </Button>
            <span className="text-sm font-bold w-6 text-center">{quantity}</span>
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-7 w-7 rounded-full hover:bg-white"
              onClick={(e) => {
                e.stopPropagation();
                handleQuantityChange(true);
              }}
            >
              <span className="text-base font-bold">+</span>
            </Button>
          </div>
        </div>
        
        <Button 
          className="w-full rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary font-bold shadow-md hover:shadow-lg transition-all"
          onClick={handleAddToBasket}
        >
          <ShoppingCart className="h-4 w-4 ml-2" />
          افزودن به سبد خرید
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProductGrid;
