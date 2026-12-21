import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Heart, Package, Share, ShoppingCart, Store } from "lucide-react";
import type { Product, ProductVariantOption } from "@/types/product";
import ProductVariantSelector, {
  getDefaultVariantSelection,
} from "@/components/product/ProductVariantSelector";
import { useToast } from "@/hooks/use-toast";
import { useBasketStore } from "@/store/basketStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { cn } from "@/lib/utils";
import { trackActivity } from "@/lib/activity";
import { isMockProduct } from "@/lib/mock-guard";
import {
  getEffectiveStock,
  isProductOptionOutOfStock,
  isProductOutOfStock,
} from "@/lib/category-mappers";

interface ProductPurchaseBoxProps {
  product: Product;
}

const ProductPurchaseBox: React.FC<ProductPurchaseBoxProps> = ({ product }) => {
  const { toast } = useToast();
  const addToBasket = useBasketStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const [quantity, setQuantity] = useState(1);
  const location = useLocation();
  const initialLocationVariants = (
    location.state as { selectedVariants?: Record<string, ProductVariantOption> } | null
  )?.selectedVariants;

  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, ProductVariantOption>
  >(() => ({
    ...getDefaultVariantSelection(product.variants),
    ...(initialLocationVariants ?? {}),
  }));

  useEffect(() => {
    setSelectedVariants({
      ...getDefaultVariantSelection(product.variants),
      ...(initialLocationVariants ?? {}),
    });
    setQuantity(1);
  }, [product.id, product.variants, initialLocationVariants]);

  const isWishlisted = wishlistItems.some((i) => i.id === product.id);

  const variantAdjustment = Object.values(selectedVariants).reduce(
    (sum, opt) => sum + (opt.priceAdjustment ?? 0),
    0,
  );
  const effectiveStock = getEffectiveStock(product, selectedVariants);
  const maxQuantity =
    typeof effectiveStock === "number" && effectiveStock > 0
      ? effectiveStock
      : 99;
  const isOutOfStock = isProductOutOfStock(product, selectedVariants);
  const normalizedAvailability = product.availability?.toLowerCase();
  const hasTrackedStockCount =
    typeof effectiveStock === "number" && effectiveStock > 0;
  const showStockRow =
    isOutOfStock ||
    hasTrackedStockCount ||
    normalizedAvailability === "available" ||
    product.isInStock === true;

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

  const handleAddToBasket = async () => {
    if (isMockProduct(product)) {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: "این محصول معتبر نیست.",
        variant: "destructive",
      });
      return;
    }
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
      await addToBasket(productToAdd, quantity);
      toast({
        title: "به سبد خرید افزوده شد",
        description: summary
          ? `${product.name} (${summary}) با موفقیت به سبد خرید اضافه شد.`
          : `${product.name} با موفقیت به سبد خرید شما افزوده شد.`,
      });
    } catch {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const handleToggleWishlist = () => {
    if (isMockProduct(product)) return;
    toggleWishlist(product);
    toast({
      title: isWishlisted ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        trackActivity({
          eventType: "product_share",
          entityType: "product",
          entityId: product.id,
          metadata: { method: "native", surface: "pdp_purchase_box" },
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      trackActivity({
        eventType: "product_share",
        entityType: "product",
        entityId: product.id,
        metadata: { method: "clipboard", surface: "pdp_purchase_box" },
      });
      toast({ title: "لینک محصول کپی شد", description: url });
    } catch {
      /* user cancelled share */
    }
  };

  return (
    <div className="lg:col-span-3" dir="rtl">
      <Card className="p-4 md:p-6 sticky top-4 border border-border shadow-md ring-1 ring-black/5 rounded-2xl">
        <div className="space-y-5">
          {/* Seller Info */}
          <div className="flex items-center justify-between text-xs md:text-sm">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Store className="h-4 w-4" />
              فروشنده
            </span>
            <div className="flex items-center gap-2">
              <span className="font-medium">{product.supplierName || "bazarAzad"}</span>
              <Badge variant="secondary" className="text-[10px] md:text-xs">
                رسمی
              </Badge>
            </div>
          </div>

          {showStockRow && (
            <div className="flex items-center justify-between text-xs md:text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Package className="h-4 w-4" />
                موجودی
              </span>
              <span
                className={cn(
                  "font-medium",
                  !isOutOfStock ? "text-emerald-600" : "text-destructive",
                )}
              >
                {isOutOfStock
                  ? "ناموجود"
                  : hasTrackedStockCount
                    ? `${effectiveStock!.toLocaleString("fa-IR")} عدد در انبار`
                    : "موجود در انبار"}
              </span>
            </div>
          )}

          {/* Interactive Product Variants */}
          {product.variants && product.variants.length > 0 && (
            <>
              <Separator />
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
                      surface: "pdp",
                      inStock: !isProductOptionOutOfStock(
                        opt,
                        product.variants?.find((v) => v.name === name),
                      ),
                    },
                  });
                }}
                compact
              />
            </>
          )}

          <Separator />

          {/* Price */}
          <div className="space-y-2 text-right">
            {isDiscount ? (
              <>
                <div className="flex items-center justify-between">
                  {product.discountPercentage && (
                    <Badge variant="destructive" className="text-[10px] md:text-xs tabular-nums">
                      {product.discountPercentage.toLocaleString("fa-IR")}٪
                    </Badge>
                  )}
                  <span className="text-xs md:text-sm text-muted-foreground line-through tabular-nums">
                    {originalPrice.toLocaleString("fa-IR")}
                  </span>
                </div>
                <div className="text-xl md:text-2xl font-bold text-right tabular-nums">
                  {finalPrice.toLocaleString("fa-IR")}
                  <span className="text-xs md:text-sm font-normal text-muted-foreground mr-1">
                    تومان
                  </span>
                </div>
              </>
            ) : (
              <div className="text-xl md:text-2xl font-bold text-right tabular-nums">
                {finalPrice.toLocaleString("fa-IR")}
                <span className="text-xs md:text-sm font-normal text-muted-foreground mr-1">
                  تومان
                </span>
              </div>
            )}
          </div>

          {/* Quantity */}
          <div className="flex items-center justify-between">
            <span className="text-xs md:text-sm text-muted-foreground">تعداد</span>
            <div className="flex items-center border rounded-lg">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
              >
                <span>-</span>
              </Button>
              <span className="px-3 text-xs md:text-sm tabular-nums">
                {quantity.toLocaleString("fa-IR")}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => quantity < maxQuantity && setQuantity(quantity + 1)}
              >
                <span>+</span>
              </Button>
            </div>
          </div>

          {/* Add to Cart */}
          <Button
            className="w-full h-11 md:h-12 text-sm md:text-base font-bold"
            onClick={handleAddToBasket}
            disabled={isOutOfStock}
          >
            <ShoppingCart className="h-5 w-5 ml-2" />
            {isOutOfStock ? "ناموجود" : "افزودن به سبد خرید"}
          </Button>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-9 md:h-10"
              onClick={handleToggleWishlist}
              aria-label="افزودن به علاقه‌مندی"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  isWishlisted && "fill-red-500 text-red-500",
                )}
              />
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-9 md:h-10"
              onClick={handleShare}
              aria-label="اشتراک‌گذاری"
            >
              <Share className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProductPurchaseBox;
