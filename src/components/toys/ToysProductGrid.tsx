
import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, Star, ShoppingCart, Eye } from 'lucide-react';
import { Product } from '@/types/product';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useCompareStore } from '@/store/compareStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toImageSrc } from '@/lib/base64';
import { filterOutMockProducts, isMockProduct } from '@/lib/mock-guard';


interface ToysProductGridProps {
  products: Product[];
}

const ToysProductGrid: React.FC<ToysProductGridProps> = ({ products }) => {
  const { addItem } = useBasketStore();
  const { addItem: addToCompare, isInCompare, items: compareItems } = useCompareStore();
  const { toast } = useToast();

  const handleAddToCart = async (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    if (isMockProduct(product)) return;
    try {
      await addItem(product);
      toast({
        title: "به سبد اضافه شد",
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

  const handleAddToCompare = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    if (isMockProduct(product)) return;
    
    if (isInCompare(product.id)) {
      toast({
        title: "این محصول در لیست مقایسه است",
        variant: "destructive"
      });
      return;
    }
    
    if (compareItems.length >= 4) {
      toast({
        title: "حداکثر ۴ محصول می‌توانید مقایسه کنید",
        variant: "destructive"
      });
      return;
    }
    
    const success = addToCompare(product);
    if (success) {
      toast({
        title: "به لیست مقایسه اضافه شد",
        description: product.name,
      });
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  // Pinterest-style column layout
  const getColumnClass = (index: number) => {
    const patterns = ['h-80', 'h-96', 'h-72', 'h-88'];
    return patterns[index % patterns.length];
  };

  const gradientColors = [
    'from-violet-500/90 via-purple-500/80 to-fuchsia-500/90',
    'from-blue-500/90 via-cyan-500/80 to-teal-500/90',
    'from-pink-500/90 via-rose-500/80 to-red-500/90',
    'from-amber-500/90 via-orange-500/80 to-yellow-500/90',
    'from-emerald-500/90 via-green-500/80 to-lime-500/90',
    'from-indigo-500/90 via-blue-500/80 to-cyan-500/90',
  ];

  const safeProducts = filterOutMockProducts(products);

  return (
    <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
      {safeProducts.map((product, index) => (
        <Link
          key={product.id}
          to={`/product/${product.id}`}
          className="block break-inside-avoid group"
        >
          <div 
            className={cn(
              "relative bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2",
              getColumnClass(index)
            )}
          >
            {/* Image with gradient overlay */}
            <div className="absolute inset-0">
              <img 
                src={toImageSrc(product.image)} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className={cn(
                "absolute inset-0 bg-gradient-to-t opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                gradientColors[index % gradientColors.length]
              )} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>

            {/* Badges */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
              {product.badge && (
                <span className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-lg">
                  {product.badge}
                </span>
              )}
              {product.discount && product.discount > 0 && (
                <span className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-lg">
                  {product.discount}٪ تخفیف
                </span>
              )}
            </div>

            {/* Floating action buttons */}
            <div className="absolute top-3 left-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0 z-10">
              <Button
                variant="secondary"
                size="icon"
                className="h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg border-0"
                onClick={(e) => {
                  e.preventDefault();
                  toast({ title: "به علاقه‌مندی‌ها اضافه شد" });
                }}
              >
                <Heart className="h-5 w-5 text-rose-500" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className={cn(
                  "h-10 w-10 rounded-full shadow-lg border-0",
                  isInCompare(product.id) 
                    ? "bg-violet-500 hover:bg-violet-600 text-white" 
                    : "bg-white/90 hover:bg-white"
                )}
                onClick={(e) => handleAddToCompare(e, product)}
              >
                <Scale className={cn("h-5 w-5", isInCompare(product.id) ? "text-white" : "text-violet-600")} />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg border-0"
              >
                <Eye className="h-5 w-5 text-blue-600" />
              </Button>
            </div>

            {/* Content at bottom */}
            <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
              <div className="space-y-2">
                <h3 className="font-bold text-white text-sm md:text-base line-clamp-2 drop-shadow-lg">
                  {product.name}
                </h3>
                
                {/* Rating */}
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span className="text-white/90 text-sm font-medium">{product.rating}</span>
                  {product.reviewCount && (
                    <span className="text-white/60 text-xs">({product.reviewCount})</span>
                  )}
                </div>

                {/* Price */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-white/50 text-xs line-through">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                    <span className="text-white font-bold text-base md:text-lg">
                      {formatPrice(product.price)} تومان
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-10 w-10 rounded-full bg-white hover:bg-violet-100 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
                    onClick={(e) => handleAddToCart(e, product)}
                  >
                    <ShoppingCart className="h-5 w-5 text-violet-600" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default ToysProductGrid;
