import React from 'react';
import { X, Heart, ShoppingCart, Star, GitCompare, Share2, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/product';
import { useBasketStore } from '@/store/basketStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCompareStore } from '@/store/compareStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface ProductQuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

const ProductQuickViewModal = ({ product, isOpen, onClose }: ProductQuickViewModalProps) => {
  const [quantity, setQuantity] = React.useState(1);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const { addItem } = useBasketStore();
  const { isInWishlist, toggleItem } = useWishlistStore();
  const { addItem: addToCompare, isInCompare, items: compareItems } = useCompareStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  if (!product) return null;

  const images = [product.image, product.image, product.image]; // Mock multiple images
  const inWishlist = isInWishlist(product.id);
  const inCompare = isInCompare(product.id);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const handleAddToCart = () => {
    addItem(product, quantity);
    toast({
      title: "به سبد اضافه شد",
      description: `${product.name} - تعداد: ${quantity}`,
    });
    setQuantity(1);
  };

  const handleToggleWishlist = () => {
    toggleItem(product);
    toast({
      title: inWishlist ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };

  const handleToggleCompare = () => {
    if (inCompare) {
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

    addToCompare(product);
    toast({
      title: "به مقایسه اضافه شد",
      description: product.name,
    });
  };

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: `${product.name} - ${formatPrice(product.discountPrice || product.price)} تومان`,
      url: `${window.location.origin}/product/${product.id}`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        toast({
          title: "لینک کپی شد",
          description: "لینک محصول در کلیپ‌بورد کپی شد",
        });
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleViewDetails = () => {
    onClose();
    navigate(`/product/${product.id}`);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-white dark:bg-slate-900 rounded-3xl border-0 shadow-2xl">
        <DialogTitle className="sr-only">{product.name}</DialogTitle>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-50 w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image Section */}
          <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 aspect-square md:aspect-auto md:h-[600px]">
            <img
              src={images[currentImageIndex]}
              alt={product.name}
              className="w-full h-full object-cover"
            />

            {/* Image Navigation */}
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
              <button
                onClick={prevImage}
                className="pointer-events-auto w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={nextImage}
                className="pointer-events-auto w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>

            {/* Image Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all duration-300",
                    index === currentImageIndex
                      ? "w-6 bg-white"
                      : "bg-white/50 hover:bg-white/70"
                  )}
                />
              ))}
            </div>

            {/* Badges */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              {product.badge && (
                <Badge className="bg-gradient-to-l from-cyan-500 to-blue-500 text-white border-0 shadow-lg">
                  {product.badge}
                </Badge>
              )}
              {product.isNew && (
                <Badge className="bg-gradient-to-l from-emerald-500 to-teal-500 text-white border-0 shadow-lg">
                  جدید
                </Badge>
              )}
              {product.discount && product.discount > 0 && (
                <Badge className="bg-gradient-to-l from-red-500 to-pink-500 text-white border-0 shadow-lg">
                  {product.discount}٪ تخفیف
                </Badge>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 md:p-8 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Category & Rating */}
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="px-3 py-1">
                  {product.category}
                </Badge>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-lg">{product.rating}</span>
                  {product.reviewCount && (
                    <span className="text-sm text-muted-foreground">
                      ({formatPrice(product.reviewCount)} نظر)
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Brand */}
              <div>
                <h2 className="text-2xl font-bold leading-relaxed text-slate-900 dark:text-white">
                  {product.name}
                </h2>
                {product.brand && (
                  <p className="text-sm text-muted-foreground mt-1">
                    برند: <span className="font-medium">{product.brand}</span>
                  </p>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Specs Preview */}
              {product.specs && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(product.specs).slice(0, 4).map(([key, value]) => (
                    <span
                      key={key}
                      className="inline-flex px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm"
                    >
                      {String(value)}
                    </span>
                  ))}
                </div>
              )}

              {/* Price */}
              <div className="space-y-2">
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="flex items-center gap-3">
                    <span className="text-lg text-slate-400 line-through">
                      {formatPrice(product.originalPrice)} تومان
                    </span>
                    {product.discount && (
                      <Badge variant="destructive" className="text-sm">
                        {product.discount}٪ تخفیف
                      </Badge>
                    )}
                  </div>
                )}
                <div className="text-3xl font-black text-slate-900 dark:text-white">
                  {formatPrice(product.discountPrice || product.price)}
                  <span className="text-base font-medium text-slate-500 mr-2">تومان</span>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">تعداد:</span>
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
              {/* Main Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={handleAddToCart}
                  className="flex-1 h-14 bg-gradient-to-l from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 rounded-xl font-bold text-lg hover:scale-[1.02] transition-transform"
                >
                  <ShoppingCart className="w-5 h-5 ml-2" />
                  افزودن به سبد
                </Button>
                <Button
                  onClick={handleToggleWishlist}
                  variant="outline"
                  className={cn(
                    "w-14 h-14 rounded-xl transition-all",
                    inWishlist && "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800"
                  )}
                >
                  <Heart
                    className={cn(
                      "w-6 h-6",
                      inWishlist && "fill-red-500 text-red-500"
                    )}
                  />
                </Button>
              </div>

              {/* Secondary Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={handleToggleCompare}
                  variant="outline"
                  className={cn(
                    "flex-1 h-12 rounded-xl",
                    inCompare && "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800"
                  )}
                >
                  <GitCompare className={cn("w-5 h-5 ml-2", inCompare && "text-blue-500")} />
                  {inCompare ? "در لیست مقایسه" : "مقایسه"}
                </Button>
                <Button
                  onClick={handleShare}
                  variant="outline"
                  className="flex-1 h-12 rounded-xl"
                >
                  <Share2 className="w-5 h-5 ml-2" />
                  اشتراک‌گذاری
                </Button>
              </div>

              {/* View Details */}
              <Button
                onClick={handleViewDetails}
                variant="ghost"
                className="w-full h-12 rounded-xl text-cyan-600 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-900/20"
              >
                مشاهده جزئیات کامل محصول
                <ChevronLeft className="w-5 h-5 mr-2" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductQuickViewModal;
