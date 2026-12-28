import React, { useState } from 'react';
import { Heart, Share2, Trash2, ShoppingCart, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/store/wishlistStore';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';
import WishlistShareModal from './WishlistShareModal';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';
import { filterOutMockProducts } from '@/lib/mock-guard';

const WishlistFloatingButton = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const { items: rawItems, removeItem, clearWishlist } = useWishlistStore();
  const items = filterOutMockProducts(rawItems);
  const { addItem } = useBasketStore();
  const { toast } = useToast();

  const handleAddAllToCart = async () => {
    const results = await Promise.allSettled(items.map((item) => addItem(item)));
    const addedCount = results.filter((r) => r.status === 'fulfilled').length;
    if (addedCount > 0) {
      toast({
        title: "همه به سبد اضافه شدند",
        description: `${addedCount} محصول به سبد خرید اضافه شد`,
      });
    } else {
      const firstFailure = results.find(
        (r): r is PromiseRejectedResult => r.status === 'rejected',
      )?.reason;
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: formatBasketErrorMessage(firstFailure),
        variant: "destructive",
      });
    }
  };

  const handleRemoveItem = (productId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    removeItem(productId);
    toast({
      title: "حذف شد",
      description: "محصول از علاقه‌مندی‌ها حذف شد",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  if (items.length === 0) return null;

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-24 left-6 z-40">
        <div className={cn(
          "transition-all duration-300",
          isExpanded ? "w-80" : "w-auto"
        )}>
          {/* Expanded Panel */}
          {isExpanded && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 mb-4 overflow-hidden animate-in slide-in-from-bottom-4">
              {/* Header */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-l from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                    <span className="font-bold">علاقه‌مندی‌ها</span>
                    <span className="text-sm text-slate-500">({items.length})</span>
                  </div>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center hover:scale-110 transition-transform"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Items */}
              <div className="max-h-64 overflow-y-auto p-2">
                {items.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <img
                      src={toImageSrc(item.image)}
                      alt={item.name}
                      className="w-14 h-14 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-sm text-slate-500">
                        {formatPrice(item.discountPrice || item.price)} تومان
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleRemoveItem(item.id, e)}
                      className="w-8 h-8 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 flex items-center justify-center text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {items.length > 5 && (
                  <Link
                    to="/user/favorites"
                    className="block text-center text-sm text-cyan-600 dark:text-cyan-400 py-2 hover:underline"
                  >
                    +{items.length - 5} محصول دیگر
                  </Link>
                )}
              </div>

              {/* Actions */}
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex gap-2">
                  <Button
                    onClick={handleAddAllToCart}
                    className="flex-1 h-10 rounded-xl bg-gradient-to-l from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 text-sm"
                  >
                    <ShoppingCart className="w-4 h-4 ml-2" />
                    افزودن همه به سبد
                  </Button>
                  <Button
                    onClick={() => setIsShareModalOpen(true)}
                    variant="outline"
                    className="w-10 h-10 rounded-xl"
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Link to="/user/favorites" className="flex-1">
                    <Button variant="outline" className="w-full h-10 rounded-xl text-sm">
                      مشاهده همه
                    </Button>
                  </Link>
                  <Button
                    onClick={clearWishlist}
                    variant="ghost"
                    className="h-10 px-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Main Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              "w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110",
              "bg-gradient-to-br from-red-500 to-pink-500 text-white",
              isExpanded && "rotate-12"
            )}
          >
            <Heart className="w-6 h-6 fill-current" />
            {items.length > 0 && (
              <span className="absolute -top-1 -right-1 w-6 h-6 bg-white text-red-500 text-xs font-bold rounded-full flex items-center justify-center shadow">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Share Modal */}
      <WishlistShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </>
  );
};

export default WishlistFloatingButton;
