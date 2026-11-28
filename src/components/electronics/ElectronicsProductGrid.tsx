import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Heart, Star, ShoppingCart, Eye, GitCompare, Cpu, Battery, HardDrive, Zap } from 'lucide-react';
import { Product } from '@/types/product';
import { useBasketStore } from '@/store/basketStore';
import { useCompareStore } from '@/store/compareStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';
import { prefetchProduct } from '@/lib/route-prefetch';

interface ElectronicsProductGridProps {
  products: Product[];
  onQuickView?: (product: Product) => void;
}

const ElectronicsProductGrid = ({ products, onQuickView }: ElectronicsProductGridProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addItem } = useBasketStore();
  const { addItem: addToCompare, isInCompare, items: compareItems } = useCompareStore();
  const { isInWishlist, toggleItem: toggleWishlist } = useWishlistStore();
  const { toast } = useToast();

  const handleProductClick = (productId: number) => {
    navigate(`/product/${productId}`);
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addItem(product);
    toast({
      title: "به سبد اضافه شد",
      description: product.name,
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    toggleWishlist(product);
    toast({
      title: isInWishlist(product.id) ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };

  const handleToggleCompare = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (isInCompare(product.id)) {
      toast({
        title: "قبلاً اضافه شده",
        description: "این محصول در لیست مقایسه است",
        variant: "destructive",
      });
      return;
    }
    
    if (compareItems.length >= 4) {
      toast({
        title: "محدودیت مقایسه",
        description: "حداکثر ۴ محصول قابل مقایسه است",
        variant: "destructive",
      });
      return;
    }

    const success = addToCompare(product);
    if (success) {
      toast({
        title: "به مقایسه اضافه شد",
        description: product.name,
      });
    }
  };

  const handleQuickView = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const getSpecIcon = (key: string) => {
    switch (key) {
      case 'processor':
      case 'cpu':
        return <Cpu className="w-3 h-3" />;
      case 'battery':
        return <Battery className="w-3 h-3" />;
      case 'storage':
      case 'ram':
        return <HardDrive className="w-3 h-3" />;
      default:
        return <Zap className="w-3 h-3" />;
    }
  };

  return (
    <div dir="rtl" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">

      {products.map((product, index) => {
        const inWishlist = isInWishlist(product.id);
        
        return (
          <div
            key={product.id}
            onClick={() => handleProductClick(product.id)}
            onMouseEnter={() => prefetchProduct(queryClient, product.id)}
            className={cn(
              "group relative bg-white dark:bg-slate-900 rounded-3xl overflow-hidden cursor-pointer transition-all duration-500",
              "border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700",
              "hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50",
              "hover:-translate-y-2"
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Image Container */}
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
              <img
                src={toImageSrc(product.image)}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Badges */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                {product.badge && (
                  <span className="px-3 py-1.5 bg-gradient-to-l from-cyan-500 to-blue-500 text-white text-xs font-bold rounded-full shadow-lg">
                    {product.badge}
                  </span>
                )}
                {product.isNew && (
                  <span className="px-3 py-1.5 bg-gradient-to-l from-emerald-500 to-teal-500 text-white text-xs font-bold rounded-full shadow-lg">
                    جدید
                  </span>
                )}
                {product.discount && product.discount > 0 && (
                  <span className="px-3 py-1.5 bg-gradient-to-l from-red-500 to-pink-500 text-white text-xs font-bold rounded-full shadow-lg">
                    {product.discount}٪
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                <button
                  onClick={(e) => handleToggleWishlist(e, product)}
                  className={cn(
                    "w-10 h-10 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-300",
                    inWishlist
                      ? "bg-red-500 text-white"
                      : "bg-white/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-900/30"
                  )}
                >
                  <Heart className={cn("w-5 h-5", inWishlist && "fill-current")} />
                </button>
                <button
                  onClick={(e) => handleToggleCompare(e, product)}
                  className={cn(
                    "w-10 h-10 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-300",
                    isInCompare(product.id)
                      ? "bg-blue-500 text-white"
                      : "bg-white/95 dark:bg-slate-800/95 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                  )}
                >
                  <GitCompare className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => handleQuickView(e, product)}
                  className="w-10 h-10 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg hover:bg-slate-100 dark:hover:bg-slate-700 hover:scale-110 transition-all duration-300"
                >
                  <Eye className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                </button>
              </div>

              {/* Quick Add Button */}
              <button
                onClick={(e) => handleAddToCart(e, product)}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 bg-gradient-to-l from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 rounded-xl font-bold text-sm opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl hover:scale-105 flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                افزودن به سبد
              </button>

              {/* Brand Logo Overlay */}
              {product.brand && (
                <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{product.brand}</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
              {/* Category & Rating */}
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs rounded-lg font-medium">
                  {product.category}
                </span>
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{product.rating}</span>
                  {product.reviewCount && (
                    <span className="text-xs text-slate-400">({formatPrice(product.reviewCount)})</span>
                  )}
                </div>
              </div>

              {/* Title */}
              <h3 className="font-bold text-slate-800 dark:text-white text-sm leading-relaxed line-clamp-2 min-h-[2.5rem] group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors duration-300">
                {product.name}
              </h3>

              {/* Quick Specs */}
              {product.specs && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(product.specs).slice(0, 3).map(([key, value]) => (
                    <span key={key} className="inline-flex items-center gap-1 px-2 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs text-slate-500 dark:text-slate-400">
                      {getSpecIcon(key)}
                      {String(value).slice(0, 15)}
                    </span>
                  ))}
                </div>
              )}

              {/* Price */}
              <div className="flex items-end justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="text-sm text-slate-400 line-through">
                      {formatPrice(product.originalPrice)} تومان
                    </div>
                  )}
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    {formatPrice(product.discountPrice || product.price)}
                    <span className="text-xs font-medium text-slate-500 mr-1">تومان</span>
                  </div>
                </div>
                
                {product.discount && product.discount > 0 && (
                  <div className="px-3 py-1.5 bg-red-50 dark:bg-red-900/30 rounded-lg">
                    <span className="text-sm font-black text-red-500">{product.discount}٪ تخفیف</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ElectronicsProductGrid;
