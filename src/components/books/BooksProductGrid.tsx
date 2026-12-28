
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '@/types/product';
import { Heart, ShoppingCart, Eye, BookOpen, Star, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useCompareStore } from '@/store/compareStore';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';
import { filterOutMockProducts, isMockProduct } from '@/lib/mock-guard';


interface BooksProductGridProps {
  products: Product[];
}

const BooksProductGrid: React.FC<BooksProductGridProps> = ({ products }) => {
  const safeProducts = filterOutMockProducts(products);
  const { addItem } = useBasketStore();
  const { addItem: addToCompare, isInCompare, items: compareProducts } = useCompareStore();
  const [favorites, setFavorites] = useState<number[]>([]);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const toggleFavorite = (productId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
    toast({
      title: favorites.includes(productId) ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
    });
  };

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isMockProduct(product)) return;
    try {
      await addItem(product, 1);
      toast({
        title: "به سبد خرید اضافه شد",
        description: product.name,
      });
    } catch (error) {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: formatBasketErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const handleAddToCompare = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isMockProduct(product)) return;
    
    if (isInCompare(product.id)) {
      toast({
        title: "این کتاب قبلاً به لیست مقایسه اضافه شده",
        variant: "destructive"
      });
      return;
    }
    
    if (compareProducts.length >= 4) {
      toast({
        title: "حداکثر ۴ کتاب می‌توانید مقایسه کنید",
        variant: "destructive"
      });
      return;
    }
    
    addToCompare(product);
    toast({
      title: "به لیست مقایسه اضافه شد",
      description: product.name,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  // Pinterest-style heights for masonry effect
  const getCardHeight = (index: number) => {
    const heights = ['h-[420px]', 'h-[480px]', 'h-[440px]', 'h-[500px]', 'h-[460px]'];
    return heights[index % heights.length];
  };

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
      {safeProducts.map((product, index) => (
        <Link
          key={product.id}
          to={`/product/${product.id}`}
          className={cn(
            "block break-inside-avoid mb-4 group relative overflow-hidden rounded-2xl bg-card shadow-lg hover:shadow-2xl transition-all duration-500 animate-fade-in",
            getCardHeight(index)
          )}
          style={{ animationDelay: `${index * 50}ms` }}
          onMouseEnter={() => setHoveredId(product.id)}
          onMouseLeave={() => setHoveredId(null)}
        >
          {/* Background Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
          
          {/* Product Image */}
          <img
            src={toImageSrc(product.image)}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          
          {/* Book Icon Decoration */}
          <div className="absolute top-3 left-3 z-20">
            <div className="w-10 h-10 rounded-full bg-amber-500/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
          </div>
          
          {/* Badges */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
            {product.discount && (
              <Badge className="bg-gradient-to-r from-rose-500 to-pink-500 text-white border-0 shadow-lg backdrop-blur-sm">
                {product.discount}٪ تخفیف
              </Badge>
            )}
            {product.badge && (
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg backdrop-blur-sm">
                {product.badge}
              </Badge>
            )}
          </div>
          
          {/* Rating */}
          <div className="absolute top-16 right-3 z-20">
            <div className="flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
              <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-white text-xs font-medium">{product.rating}</span>
              <span className="text-white/70 text-xs">({product.reviewCount})</span>
            </div>
          </div>
          
          {/* Floating Action Buttons */}
          <div 
            className={cn(
              "absolute left-3 top-1/3 z-20 flex flex-col gap-2 transition-all duration-300",
              hoveredId === product.id ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
            )}
          >
            <Button
              size="icon"
              variant="secondary"
              className={cn(
                "h-10 w-10 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300",
                favorites.includes(product.id) 
                  ? "bg-rose-500 text-white hover:bg-rose-600" 
                  : "bg-white/90 text-gray-700 hover:bg-white hover:text-rose-500"
              )}
              onClick={(e) => toggleFavorite(product.id, e)}
            >
              <Heart className={cn("h-5 w-5", favorites.includes(product.id) && "fill-current")} />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-10 w-10 rounded-full bg-white/90 text-gray-700 hover:bg-white hover:text-amber-600 shadow-lg backdrop-blur-sm transition-all duration-300"
              onClick={(e) => handleAddToCompare(product, e)}
            >
              <Scale className="h-5 w-5" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-10 w-10 rounded-full bg-white/90 text-gray-700 hover:bg-white hover:text-blue-600 shadow-lg backdrop-blur-sm transition-all duration-300"
            >
              <Eye className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-4">
            <h3 className="text-white font-bold text-base mb-2 line-clamp-2 leading-relaxed">
              {product.name}
            </h3>
            
            {/* Price Section */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex flex-col">
                {product.originalPrice && (
                  <span className="text-gray-400 text-xs line-through">
                    {formatPrice(product.originalPrice)} تومان
                  </span>
                )}
                <span className="text-white font-bold text-lg">
                  {formatPrice(product.price)} تومان
                </span>
              </div>
            </div>
            
            {/* Add to Cart Button */}
            <Button
              className={cn(
                "w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium rounded-xl shadow-lg transition-all duration-300",
                hoveredId === product.id ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
              onClick={(e) => handleAddToCart(product, e)}
            >
              <ShoppingCart className="h-4 w-4 ml-2" />
              افزودن به سبد
            </Button>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl" />
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl" />
        </Link>
      ))}
    </div>
  );
};

export default BooksProductGrid;
