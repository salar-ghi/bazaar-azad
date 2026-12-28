import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Heart,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product, ProductVariantOption } from "@/types/product";
import ProductVariantSelector, {
  getDefaultVariantSelection,
} from "@/components/product/ProductVariantSelector";
import { formatBasketErrorMessage, useBasketStore } from "@/store/basketStore";
import { formatWarrantyLabel } from "@/lib/category-mappers";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCompareStore } from "@/store/compareStore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { toImageSrc } from "@/lib/base64";
import { useNavigate } from "react-router-dom";
import { trackActivity } from "@/lib/activity";
import { isMockProduct } from "@/lib/mock-guard";

interface ProductQuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

const ProductQuickViewModal = ({
  product,
  isOpen,
  onClose,
}: ProductQuickViewModalProps) => {
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, ProductVariantOption>
  >({});

  const { addItem } = useBasketStore();
  const { isInWishlist, toggleItem } = useWishlistStore();
  const {
    addItem: addToCompare,
    isInCompare,
    items: compareItems,
  } = useCompareStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    setQuantity(1);
    setCurrentImageIndex(0);
    setSelectedVariants(getDefaultVariantSelection(product?.variants));
  }, [product]);

  useEffect(() => {
    if (!isOpen || !product || isMockProduct(product)) return;
    const effectivePrice =
      product.discountPrice && product.discountPrice > 0
        ? product.discountPrice
        : product.price;
    const inStock =
      product.stockQuantity !== 0 &&
      product.availability !== "out_of_stock" &&
      product.availability !== "unavailable";
    trackActivity({
      eventType: "product_quick_view",
      entityType: "product",
      entityId: product.id,
      value: effectivePrice,
      metadata: {
        category: product.category,
        brand: product.brand,
        inStock,
        hasIntroduction: Boolean(product.hasIntroduction),
        variantCount: product.variants?.length ?? 0,
      },
    });
  }, [isOpen, product]);

  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.image, ...(product.additionalImages ?? [])]
      .filter(Boolean)
      .map((src) => toImageSrc(src));
    return list.length ? list : [toImageSrc(undefined)];
  }, [product]);

  const specEntries = useMemo(() => {
    if (!product) return [];
    const merged = {
      ...(product.specifications ?? {}),
      ...(product.specs ?? {}),
      ...(product.attributes ?? {}),
    };
    return Object.entries(merged)
      .filter(([, v]) => v !== undefined && String(v).trim() !== "")
      .slice(0, 4);
  }, [product]);

  if (!product || isMockProduct(product)) return null;

  const inWishlist = isInWishlist(product.id);
  const inCompare = isInCompare(product.id);

  const variantAdjustment = Object.values(selectedVariants).reduce(
    (sum, opt) => sum + (opt.priceAdjustment ?? 0),
    0,
  );
  const baseOriginal =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : product.price;
  const baseFinal =
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < baseOriginal
      ? product.discountPrice
      : product.price;
  const originalPrice = Math.max(0, baseOriginal + variantAdjustment);
  const finalPrice = Math.max(0, baseFinal + variantAdjustment);
  const isDiscount = originalPrice > finalPrice;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("fa-IR").format(price);

  const handleAddToCart = async () => {
    if (isMockProduct(product)) return;
    const productToAdd: Product =
      variantAdjustment !== 0
        ? {
            ...product,
            price: originalPrice,
            discountPrice: isDiscount ? finalPrice : undefined,
          }
        : product;
    const summary = Object.values(selectedVariants)
      .map((o) => o.name)
      .join(" / ");
    try {
      await addItem(productToAdd, quantity);
      toast({
        title: "به سبد اضافه شد",
        description: summary
          ? `${product.name} (${summary}) - تعداد: ${quantity}`
          : `${product.name} - تعداد: ${quantity}`,
      });
      setQuantity(1);
    } catch (error) {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: formatBasketErrorMessage(error),
        variant: "destructive",
      });
    }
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
      text: `${product.name} - ${formatPrice(finalPrice)} تومان`,
      url: `${window.location.origin}/product/${product.id}`,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        trackActivity({
          eventType: "product_share",
          entityType: "product",
          entityId: product.id,
          metadata: { method: "native", surface: "quick_view" },
        });
      } else {
        await navigator.clipboard.writeText(shareData.url);
        trackActivity({
          eventType: "product_share",
          entityType: "product",
          entityId: product.id,
          metadata: { method: "clipboard", surface: "quick_view" },
        });
        toast({
          title: "لینک کپی شد",
          description: "لینک محصول در کلیپ‌بورد کپی شد",
        });
      }
    } catch {
      /* user cancelled */
    }
  };

  const handleViewDetails = () => {
    onClose();
    navigate(`/product/${product.id}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        dir="rtl"
        className="max-w-4xl max-h-[92vh] overflow-y-auto p-0 bg-white rounded-3xl border-0 shadow-2xl"
      >
        <DialogTitle className="sr-only">{product.name}</DialogTitle>

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="absolute top-3.5 left-3.5 z-50 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-105 transition-transform"
        >
          <X className="w-4 h-4 text-slate-700" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image Section */}
          <div className="relative bg-gradient-to-br from-slate-50 to-slate-100 aspect-square md:aspect-auto md:min-h-[520px]">
            <img
              src={images[currentImageIndex] ?? images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />

            {images.length > 1 && (
              <>
                <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentImageIndex(
                        (prev) => (prev - 1 + images.length) % images.length,
                      )
                    }
                    className="pointer-events-auto w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-105"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentImageIndex((prev) => (prev + 1) % images.length)
                    }
                    className="pointer-events-auto w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-105"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        index === currentImageIndex
                          ? "w-6 bg-white"
                          : "w-2 bg-white/60 hover:bg-white/85",
                      )}
                    />
                  ))}
                </div>
              </>
            )}

            <div className="absolute top-3.5 right-3.5 flex flex-col gap-1.5">
              {product.badge && (
                <Badge className="bg-slate-900 text-white border-0 shadow-sm">
                  {product.badge}
                </Badge>
              )}
              {isDiscount && product.discountPercentage && (
                <Badge className="bg-rose-600 text-white border-0 shadow-sm tabular-nums">
                  {formatPrice(product.discountPercentage)}٪ تخفیف
                </Badge>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" className="px-2.5 py-0.5 text-xs">
                  {product.brand || product.category}
                </Badge>
                {product.rating > 0 && (
                  <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{product.rating.toFixed(1)}</span>
                    {product.reviewCount && (
                      <span className="font-normal text-amber-600/80">
                        ({formatPrice(product.reviewCount)} نظر)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {formatWarrantyLabel(product) && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{formatWarrantyLabel(product)}</span>
                </div>
              )}

              <h2 className="text-lg sm:text-xl font-extrabold leading-relaxed text-slate-900">
                {product.name}
              </h2>

              {(product.introSummary || product.description) && (
                <div className="space-y-1.5">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {product.introSummary || product.description}
                  </p>
                  {product.hasIntroduction && (
                    <button
                      type="button"
                      onClick={handleViewDetails}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      مشاهده معرفی کامل
                    </button>
                  )}
                </div>
              )}

              {/* Interactive Product Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <ProductVariantSelector
                    variants={product.variants}
                    selected={selectedVariants}
                    onSelect={(name, opt) => {
                      setSelectedVariants((prev) => ({ ...prev, [name]: opt }));
                      trackActivity({
                        eventType: "product_variant_select",
                        entityType: "product",
                        entityId: product.id,
                        value: opt.priceAdjustment ?? 0,
                        metadata: {
                          variantName: name,
                          optionName: opt.name,
                          surface: "quick_view",
                          inStock: opt.isAvailable !== false && opt.stockQuantity !== 0,
                        },
                      });
                    }}
                    compact
                  />
                </div>
              )}

              {/* Dynamic Attributes / Specs Preview */}
              {specEntries.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {specEntries.map(([key, value]) => (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700"
                    >
                      <span className="text-slate-400">{key}:</span>
                      <span className="font-semibold">{String(value)}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Price */}
              <div className="space-y-1 pt-1">
                {isDiscount && (
                  <span className="block text-sm text-slate-400 line-through tabular-nums">
                    {formatPrice(originalPrice)} تومان
                  </span>
                )}
                <div className="text-2xl sm:text-3xl font-black text-slate-950 tabular-nums">
                  {formatPrice(finalPrice)}
                  <span className="text-sm font-semibold text-slate-500 mr-1.5">
                    تومان
                  </span>
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-600">تعداد:</span>
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-bold tabular-nums">
                    {formatPrice(quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4">
              <div className="flex gap-2.5">
                <Button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 h-12 rounded-xl bg-slate-900 hover:bg-primary text-white font-bold text-sm"
                >
                  <ShoppingCart className="w-4 h-4 ml-2" />
                  افزودن به سبد خرید
                </Button>
                <Button
                  type="button"
                  onClick={handleToggleWishlist}
                  variant="outline"
                  className={cn(
                    "w-12 h-12 rounded-xl",
                    inWishlist && "bg-rose-50 border-rose-200",
                  )}
                  aria-label="علاقه‌مندی"
                >
                  <Heart
                    className={cn(
                      "w-5 h-5",
                      inWishlist && "fill-rose-500 text-rose-500",
                    )}
                  />
                </Button>
              </div>

              <div className="flex gap-2.5">
                <Button
                  type="button"
                  onClick={handleToggleCompare}
                  variant="outline"
                  className={cn(
                    "flex-1 h-10 rounded-xl text-xs font-semibold",
                    inCompare && "bg-primary/10 border-primary/30 text-primary",
                  )}
                >
                  <GitCompare className="w-4 h-4 ml-1.5" />
                  {inCompare ? "در لیست مقایسه" : "مقایسه"}
                </Button>
                <Button
                  type="button"
                  onClick={handleShare}
                  variant="outline"
                  className="flex-1 h-10 rounded-xl text-xs font-semibold"
                >
                  <Share2 className="w-4 h-4 ml-1.5" />
                  اشتراک‌گذاری
                </Button>
              </div>

              <Button
                type="button"
                onClick={handleViewDetails}
                variant="ghost"
                className="w-full h-10 rounded-xl text-xs font-bold text-primary hover:bg-primary/5"
              >
                مشاهده جزئیات و مشخصات کامل محصول
                <ChevronLeft className="w-4 h-4 mr-1" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductQuickViewModal;
