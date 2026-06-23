
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, ShoppingCart, Heart, Sparkles } from 'lucide-react';
import { Product } from '@/types/product';
import { Link } from 'react-router-dom';
import { useBasketStore } from '@/store/basketStore';
import { useToast } from "@/hooks/use-toast";import { toImageSrc } from '@/lib/base64';


interface PerfumeProductsListProps {
  products: Product[];
}

const PerfumeProductsList: React.FC<PerfumeProductsListProps> = ({ products }) => {
  const addToBasket = useBasketStore((state) => state.addItem);
  const { toast } = useToast();

  const handleAddToBasket = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToBasket(product, 1);
    
    toast({
      title: "محصول به سبد خرید اضافه شد",
      description: `${product.name} با موفقیت به سبد خرید افزوده شد.`,
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map(product => {
        const isDiscount = product.discountPrice && product.discountPrice < product.price;
        
        return (
          <Card key={product.id} className="group relative overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-gradient-to-b from-white to-purple-50/20 border-purple-100">
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50">
              <Link to={`/product/${product.id}`}>
                <img 
                  src={toImageSrc(product.image)} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </Link>
              
              {/* Luxury Overlay Effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-purple-900/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Badges */}
              <div className="absolute top-3 right-3 flex flex-col gap-2">
                {product.isNew && (
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                    <Sparkles className="h-3 w-3" />
                    جدید
                  </span>
                )}
                {isDiscount && product.discountPercentage && (
                  <span className="inline-block bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs px-3 py-1 rounded-full shadow-lg font-bold">
                    {product.discountPercentage}٪-
                  </span>
                )}
              </div>
              
              {/* Favorite Button */}
              <Button 
                variant="ghost"
                size="icon"
                className="absolute top-3 left-3 h-8 w-8 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white hover:scale-110 transition-all duration-300 shadow-lg"
              >
                <Heart className="h-4 w-4 text-gray-600 hover:text-red-500 transition-colors" />
              </Button>

              {/* Sparkle Effect */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <Sparkles className="h-8 w-8 text-purple-300 animate-pulse" />
              </div>
              
              {/* Quick Actions */}
              <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                <Button 
                  onClick={(e) => handleAddToBasket(product, e)}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg"
                  size="sm"
                >
                  <ShoppingCart className="ml-2 h-4 w-4" />
                  افزودن به سبد
                </Button>
              </div>
            </div>
            
            <CardContent className="p-4 space-y-3">
              <Link 
                to={`/product/${product.id}`} 
                className="block"
              >
                <h3 className="font-semibold line-clamp-2 hover:text-purple-600 transition-colors text-right text-sm leading-5">
                  {product.name}
                </h3>
              </Link>
              
              {/* Brand */}
              {product.brand && (
                <p className="text-xs text-gray-500 font-medium">
                  برند: {product.brand}
                </p>
              )}
              
              {/* Gender/Type Info */}
              {product.specs?.['جنسیت'] && (
                <p className="text-xs text-purple-600 font-medium">
                  {product.specs['جنسیت']}
                </p>
              )}
              
              {/* Rating */}
              <div className="flex items-center gap-1">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i}
                      className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-600">({product.rating})</span>
              </div>
              
              {/* Price */}
              <div className="flex items-center justify-between pt-2">
                <div className="text-left">
                  {isDiscount ? (
                    <div className="space-y-1">
                      <span className="text-lg font-bold text-purple-600 block">
                        {product.discountPrice?.toLocaleString()} تومان
                      </span>
                      <span className="text-xs text-gray-400 line-through block">
                        {product.price.toLocaleString()} تومان
                      </span>
                    </div>
                  ) : (
                    <span className="text-lg font-bold text-gray-800">
                      {product.price.toLocaleString()} تومان
                    </span>
                  )}
                </div>
                
                <Sparkles className="h-5 w-5 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default PerfumeProductsList;
