
import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  image: string;
  rating: number;
  category: string;
  isFavorite?: boolean;
  isNew?: boolean;
}

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'special';
}

const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'default' }) => {
  const isDiscount = product.discountPrice && product.discountPrice < product.price;
  
  return (
    <div className={cn(
      "product-card group relative flex flex-col rounded-xl overflow-hidden transition-all duration-300",
      "bg-white shadow-sm hover:shadow-xl hover:translate-y-[-5px]",
      variant === 'special' ? "border-2 border-primary/20" : "border border-gray-100"
    )}>
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {product.isNew && (
            <span className="inline-block bg-primary text-white text-xs px-3 py-1 rounded-full shadow-sm">جدید</span>
          )}
          {isDiscount && product.discountPercentage && (
            <span className="inline-block bg-red-500 text-white text-xs px-3 py-1 rounded-full shadow-sm">
              {product.discountPercentage}٪-
            </span>
          )}
        </div>
        
        <Button 
          variant="outline"
          size="icon"
          className="absolute top-3 left-3 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm"
        >
          <Heart className={cn(
            "h-4 w-4 transition-colors",
            product.isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
          )} />
        </Button>
      </div>
      
      <div className="p-5 flex flex-col flex-grow space-y-3">
        <Link 
          to={`/product/${product.id}`} 
          className="text-sm font-medium line-clamp-2 hover:text-primary transition-colors text-right"
        >
          {product.name}
        </Link>
        
        <div className="flex items-center justify-between mt-auto pt-3">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span className="text-xs text-gray-600">{product.rating}</span>
          </div>
          
          <div className="text-left">
            {isDiscount ? (
              <div className="space-y-1">
                <span className="text-sm font-bold block text-primary">
                  {product.discountPrice?.toLocaleString()} تومان
                </span>
                <span className="text-xs text-gray-500 line-through block">
                  {product.price.toLocaleString()} تومان
                </span>
              </div>
            ) : (
              <span className="text-sm font-bold text-gray-800">
                {product.price.toLocaleString()} تومان
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="quick-view absolute inset-x-0 -bottom-14 bg-gradient-to-r from-primary to-secondary text-white py-3 text-center text-sm font-medium opacity-0 transition-all duration-300 group-hover:bottom-0 group-hover:opacity-100 shadow-lg">
        مشاهده و خرید
      </div>
    </div>
  );
};

export default ProductCard;
