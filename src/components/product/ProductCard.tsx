import React, { memo, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Check,
  Eye,
  GitCompare,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn, isNewProduct } from "@/lib/utils";
import type { Product, ProductVariant, ProductVariantOption } from "@/types/product";
import type { CategoryAttributeDefinition } from "@/lib/filters/types";
import { formatBasketErrorMessage, useBasketStore } from "@/store/basketStore";
import { useCompareStore } from "@/store/compareStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { toImageSrc } from "@/lib/base64";
import { prefetchProduct } from "@/lib/route-prefetch";
import {
  formatWarrantyLabel,
  getEffectiveStock,
  isProductOptionOutOfStock,
  isProductOutOfStock,
  resolveColorHex,
} from "@/lib/category-mappers";
import { extractProductCardHighlights } from "@/lib/filters/engine";
import { trackActivity, useImpression } from "@/lib/activity";
import { isMockProduct } from "@/lib/mock-guard";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "special";
  /**
   * "catalog": full enterprise card for category grids (attribute pills,
   * variant chips, savings callout, quick view/compare, prominent buy CTA).
   * "compact": streamlined card for horizontal home/related carousels.
   */
  mode?: "compact" | "catalog";
  /** Category attribute definitions (for resolving EAV option labels on cards) */
  attributeDefs?: CategoryAttributeDefinition[];
  onToggleFavorite?: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  showCompare?: boolean;
  fetchPriority?: "high" | "low" | "auto";
}

const fa = (n: number) => n.toLocaleString("fa-IR");

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = "default",
  mode = "compact",
  attributeDefs,
  onToggleFavorite,
  onQuickView,
  showCompare = false,
  fetchPriority,
}) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToBasket = useBasketStore((state) => state.addItem);

  const isInWishlistStore = useWishlistStore((state) =>
    state.items.some((i) => i.id === product.id),
  );
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);

  const isInCompareStore = useCompareStore((state) =>
    state.items.some((i) => i.id === product.id),
  );
  const compareCount = useCompareStore((state) => state.items.length);
  const addToCompare = useCompareStore((state) => state.addItem);
  const removeFromCompare = useCompareStore((state) => state.removeItem);

  // Interactive variant selection right on the card
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, ProductVariantOption>
  >({});
  const [justAdded, setJustAdded] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);

  const isCatalog = mode === "catalog";

  // Extract color variant & primary non-color variant (e.g. capacity / size / volume)
  const { colorVariant, primaryChipVariant } = useMemo(() => {
    const vars = product.variants ?? [];
    const colorV = vars.find(
      (v) => v.type === "color" && v.options.some((o) => o.isAvailable !== false),
    );
    const chipV = vars.find(
      (v) => v.type !== "color" && v.options.some((o) => o.isAvailable !== false),
    );
    return { colorVariant: colorV, primaryChipVariant: chipV };
  }, [product.variants]);

  const colorSwatches = useMemo(() => {
    if (colorVariant) {
      return colorVariant.options
        .filter((o) => o.isAvailable !== false)
        .map((opt) => ({
          option: opt,
          hex: resolveColorHex(opt.value, opt.name) ?? "#cbd5e1",
          variantKey: colorVariant.name,
        }));
    }
    if (product.color) {
      const hex = resolveColorHex(product.color, product.color);
      if (hex) {
        return [
          {
            option: { name: product.color, value: hex } as ProductVariantOption,
            hex,
            variantKey: "رنگ",
          },
        ];
      }
    }
    return [];
  }, [colorVariant, product.color]);

  const chipOptions = useMemo(() => {
    if (!primaryChipVariant) return [];
    return primaryChipVariant.options.filter((o) => o.isAvailable !== false);
  }, [primaryChipVariant]);

  const specHighlights = useMemo(
    () => (isCatalog ? extractProductCardHighlights(product, attributeDefs, 2) : []),
    [isCatalog, product, attributeDefs],
  );

  // Live price adjustment from selected card variants
  const variantAdjustment = useMemo(() => {
    return Object.values(selectedOptions).reduce(
      (sum, opt) => sum + (opt.priceAdjustment ?? 0),
      0,
    );
  }, [selectedOptions]);

  const baseOriginalPrice =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : product.price;
  const baseFinalPrice =
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < baseOriginalPrice
      ? product.discountPrice
      : product.price;

  const originalPrice = Math.max(0, baseOriginalPrice + variantAdjustment);
  const finalPrice = Math.max(0, baseFinalPrice + variantAdjustment);
  const isDiscount = originalPrice > finalPrice && finalPrice > 0;
  const savingsAmount = isDiscount ? originalPrice - finalPrice : 0;

  const computedDiscountPct =
    product.discountPercentage ??
    product.discount ??
    (isDiscount && originalPrice > 0
      ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
      : undefined);

  const effectiveStock = getEffectiveStock(product, selectedOptions);
  const isOutOfStock = isProductOutOfStock(product, selectedOptions);
  const isLowStock =
    !isOutOfStock &&
    typeof effectiveStock === "number" &&
    effectiveStock > 0 &&
    effectiveStock <= 5;

  const isWishlisted = isInWishlistStore || product.isFavorite;
  const showNewBadge = isNewProduct(product) && !product.badge;
  const hasRating = typeof product.rating === "number" && product.rating > 0;
  const secondaryImage = product.additionalImages?.[0];
  const cardIntro = isCatalog
    ? product.introSummary || product.description
    : undefined;
  const warrantyText = formatWarrantyLabel(product);

  const selectedVariantSummary = useMemo(() => {
    const entries = Object.entries(selectedOptions);
    if (!entries.length) return "";
    return entries.map(([, opt]) => opt.name).join(" / ");
  }, [selectedOptions]);

  const isBlockedMock = isMockProduct(product);

  const cardRef = useImpression<HTMLElement>(
    () => {
      if (isBlockedMock) return;
      trackActivity({
        eventType: "product_impression",
        entityType: "product",
        entityId: product.id,
        value: finalPrice,
        priority: "low",
        dedupeKey: `imp:product:${product.id}`,
        dedupeScope: "route",
        metadata: {
          category: product.category,
          hasDiscount: isDiscount,
          inStock: !isOutOfStock,
          mode,
        },
      });
    },
    { key: product.id },
  );

  const goToProduct = () => {
    if (isBlockedMock) return;
    trackActivity({
      eventType: "product_click",
      entityType: "product",
      entityId: product.id,
      value: finalPrice,
      metadata: {
        category: product.category,
        brand: product.brand,
        hasDiscount: isDiscount,
        discountPercentage: computedDiscountPct,
        inStock: !isOutOfStock,
        mode,
        selectedVariants: selectedVariantSummary || undefined,
      },
    });
    navigate(`/product/${product.id}`, {
      state:
        Object.keys(selectedOptions).length > 0
          ? { selectedVariants: selectedOptions }
          : undefined,
    });
  };
  const handlePrefetch = () => {
    setHasHovered(true);
    if (isBlockedMock) return;
    prefetchProduct(queryClient, product.id);
  };

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleSelectOption = (
    e: React.MouseEvent,
    v: ProductVariant | string,
    opt: ProductVariantOption,
  ) => {
    stop(e);
    const key = typeof v === "string" ? v : v.name;
    setSelectedOptions((prev) => ({ ...prev, [key]: opt }));
    trackActivity({
      eventType: "product_variant_select",
      entityType: "product",
      entityId: product.id,
      value: opt.priceAdjustment ?? 0,
      metadata: {
        variantName: key,
        optionName: opt.name,
        surface: "card",
        inStock: !isProductOptionOutOfStock(
          opt,
          typeof v === "string"
            ? product.variants?.find((pv) => pv.name === v)
            : v,
        ),
      },
    });
  };

  const handleAddToBasket = async (e: React.MouseEvent) => {
    stop(e);
    if (isOutOfStock || isBlockedMock) return;
    try {
      const productToAdd: Product =
        variantAdjustment !== 0
          ? {
              ...product,
              price: originalPrice,
              discountPrice: isDiscount ? finalPrice : undefined,
            }
          : product;
      await addToBasket(productToAdd, 1);
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1500);
      toast({
        title: "به سبد خرید اضافه شد",
        description: selectedVariantSummary
          ? `${product.name} (${selectedVariantSummary})`
          : product.name,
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
    stop(e);
    if (isBlockedMock) return;
    if (onToggleFavorite) {
      onToggleFavorite(product);
      return;
    }
    toggleWishlist(product);
    toast({
      title: isWishlisted ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      description: product.name,
    });
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    stop(e);
    if (isBlockedMock) return;
    if (isInCompareStore) {
      removeFromCompare(product.id);
      toast({
        title: "از لیست مقایسه حذف شد",
        description: product.name,
      });
      return;
    }
    if (compareCount >= 4) {
      toast({
        title: "محدودیت مقایسه",
        description: "حداکثر ۴ محصول به صورت همزمان قابل مقایسه است.",
        variant: "destructive",
      });
      return;
    }
    addToCompare(product);
    toast({
      title: "به لیست مقایسه اضافه شد",
      description: product.name,
    });
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    stop(e);
    if (isBlockedMock) return;
    onQuickView?.(product);
  };

  if (isBlockedMock) return null;

  return (
    <article
      ref={cardRef}
      dir="rtl"
      itemScope
      itemType="https://schema.org/Product"
      onClick={goToProduct}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goToProduct();
        }
      }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white cursor-pointer select-none",
        "border border-slate-200/80 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.07)]",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_20px_40px_-16px_rgba(15,23,42,0.18)]",
        "active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        variant === "special" &&
          "border-primary/25 shadow-[0_8px_26px_-12px_hsl(var(--primary)/0.22)] hover:border-primary/45",
      )}
    >
      <meta itemProp="sku" content={String(product.id)} />
      <meta itemProp="category" content={product.category} />
      {product.brand && <meta itemProp="brand" content={product.brand} />}

      {/* ---------- Visual Product Stage ---------- */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-b from-[#F8F9FB] to-[#F1F4F8]">
        <img
          src={toImageSrc(product.thumbnailUrl || product.image)}
          alt={`${product.name}${product.brand ? ` - ${product.brand}` : ""}`}
          width={400}
          height={400}
          loading="lazy"
          decoding="async"
          fetchPriority={fetchPriority}
          itemProp="image"
          className={cn(
            "h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.06]",
            secondaryImage && hasHovered && "group-hover:opacity-0",
            isOutOfStock && "opacity-60 grayscale-[35%]",
          )}
        />
        {secondaryImage && hasHovered && (
          <img
            src={toImageSrc(secondaryImage)}
            alt=""
            aria-hidden="true"
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            className={cn(
              "absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.06] group-hover:opacity-100",
              isOutOfStock && "grayscale-[35%]",
            )}
          />
        )}

        {/* Subtle bottom depth vignette on hover */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Top-Right Conversion Badges (max 2) */}
        <div className="pointer-events-none absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex flex-col items-end gap-1 z-10">
          {isDiscount && computedDiscountPct && computedDiscountPct > 0 && (
            <span className="inline-flex items-center rounded-full bg-gradient-to-l from-rose-600 to-pink-600 px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold tracking-tight text-white shadow-sm tabular-nums">
              {fa(computedDiscountPct)}٪-
            </span>
          )}
          {product.badge ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-900/90 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-white backdrop-blur-sm shadow-sm">
              <Sparkles className="h-2.5 w-2.5 text-amber-300" />
              {product.badge}
            </span>
          ) : showNewBadge ? (
            <span className="inline-flex items-center rounded-full bg-emerald-600/95 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-white backdrop-blur-sm shadow-sm">
              جدید
            </span>
          ) : null}
        </div>

        {/* Top-Left Utility Rail (Wishlist + Optional QuickView & Compare) */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isWishlisted ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
            className={cn(
              "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full",
              "border border-black/5 bg-white/90 backdrop-blur-md shadow-sm",
              "transition-all duration-200 hover:scale-110 hover:bg-white active:scale-95",
              isWishlisted
                ? "text-rose-500 opacity-100"
                : "text-slate-500 hover:text-rose-500 opacity-95 sm:opacity-0 sm:group-hover:opacity-100",
            )}
          >
            <Heart
              className={cn(
                "h-3.5 w-3.5 sm:h-4 sm:w-4",
                isWishlisted && "fill-rose-500 text-rose-500",
              )}
            />
          </button>

          {isCatalog && onQuickView && (
            <button
              type="button"
              onClick={handleQuickViewClick}
              aria-label="نمای سریع"
              title="نمای سریع"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-black/5 bg-white/90 text-slate-600 backdrop-blur-md shadow-sm opacity-0 transition-all duration-200 hover:scale-110 hover:bg-white hover:text-primary group-hover:opacity-100"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}

          {isCatalog && showCompare && (
            <button
              type="button"
              onClick={handleToggleCompare}
              aria-label={isInCompareStore ? "حذف از مقایسه" : "مقایسه محصول"}
              title={isInCompareStore ? "در لیست مقایسه" : "مقایسه"}
              className={cn(
                "hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-black/5 backdrop-blur-md shadow-sm transition-all duration-200 hover:scale-110",
                isInCompareStore
                  ? "bg-primary text-white opacity-100"
                  : "bg-white/90 text-slate-600 hover:bg-white hover:text-primary opacity-0 group-hover:opacity-100",
              )}
            >
              <GitCompare className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Bottom-Right Trust / Urgency Pill */}
        {!isOutOfStock && (product.isFastDelivery || isLowStock) && (
          <div className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 z-10">
            {isLowStock ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/95 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-white shadow-sm backdrop-blur-sm">
                تنها {fa(effectiveStock!)} عدد موجود
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-emerald-700 shadow-sm ring-1 ring-emerald-500/20 backdrop-blur-md">
                <Zap className="h-2.5 w-2.5 fill-emerald-500 text-emerald-500" />
                ارسال سریع
              </span>
            )}
          </div>
        )}
      </div>

      {/* ---------- Enterprise Card Body ---------- */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        {/* Brand + Rating Trust Row */}
        <div className="mb-1 flex items-center justify-between gap-1.5 min-h-[18px]">
          <span className="inline-flex items-center gap-1 truncate text-[10px] sm:text-[11px] font-bold text-slate-400">
            {product.brand || "تضمین اصالت"}
          </span>
          {hasRating && (
            <div
              className="flex items-center gap-0.5 shrink-0 rounded-md bg-amber-50/90 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-amber-700 tabular-nums"
              itemProp="aggregateRating"
              itemScope
              itemType="https://schema.org/AggregateRating"
            >
              <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-400 text-amber-400" />
              <span itemProp="ratingValue">{product.rating.toFixed(1)}</span>
              {typeof product.reviewCount === "number" && product.reviewCount > 0 && (
                <>
                  <meta itemProp="reviewCount" content={String(product.reviewCount)} />
                  <span className="hidden sm:inline text-[9.5px] font-medium text-amber-600/75">
                    ({fa(product.reviewCount)})
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Product Title */}
        <h3
          itemProp="name"
          className="line-clamp-2 min-h-[2.45rem] sm:min-h-[2.7rem] text-[11.5px] sm:text-[13px] font-bold leading-[1.6] text-slate-800 transition-colors duration-200 group-hover:text-primary"
        >
          {product.name}
        </h3>

        {/* Subtle Intro Excerpt + Full Intro Indicator */}
        {cardIntro && (
          <p
            className={cn(
              "mt-1 text-slate-500 leading-relaxed",
              isCatalog
                ? "line-clamp-2 text-[10.5px] sm:text-[11px]"
                : "line-clamp-1 text-[10px]",
            )}
          >
            {cardIntro}
          </p>
        )}
        {isCatalog && product.hasIntroduction && (
          <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-md bg-primary/[0.07] px-1.5 py-0.5 text-[9.5px] font-bold text-primary">
            <BookOpen className="h-2.5 w-2.5" />
            معرفی کامل
          </span>
        )}

        {warrantyText && (
          <div className="mt-1.5 inline-flex max-w-full items-center gap-1 rounded-md bg-emerald-50/90 px-1.5 py-0.5 text-[10px] sm:text-[10.5px] font-medium text-emerald-700 border border-emerald-200/70">
            <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600" />
            <span className="truncate">{warrantyText}</span>
          </div>
        )}

        {/* Interactive Variants Strip (Color Swatches + Size/Capacity Chips) */}
        {(colorSwatches.length > 0 || (isCatalog && chipOptions.length > 0)) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {colorSwatches.length > 0 && (
              <div className="flex items-center gap-1" aria-label="رنگ‌های موجود">
                {colorSwatches.slice(0, 5).map(({ option, hex, variantKey }) => {
                  const isActive = selectedOptions[variantKey]?.name === option.name;
                  return (
                    <button
                      key={option.name}
                      type="button"
                      title={option.name}
                      aria-label={`انتخاب رنگ ${option.name}`}
                      onClick={(e) => handleSelectOption(e, variantKey, option)}
                      className={cn(
                        "h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border border-black/15 shadow-sm transition-transform hover:scale-125",
                        isActive && "ring-2 ring-primary ring-offset-1 scale-110",
                      )}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
                {colorSwatches.length > 5 && (
                  <span className="text-[9.5px] font-bold text-slate-400 tabular-nums">
                    +{fa(colorSwatches.length - 5)}
                  </span>
                )}
              </div>
            )}

            {isCatalog && primaryChipVariant && chipOptions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                {chipOptions.slice(0, 3).map((opt) => {
                  const isActive =
                    selectedOptions[primaryChipVariant.name]?.name === opt.name;
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={(e) => handleSelectOption(e, primaryChipVariant, opt)}
                      className={cn(
                        "rounded-md border px-1.5 py-0.5 text-[9.5px] sm:text-[10px] font-semibold transition-colors",
                        isActive
                          ? "border-primary bg-primary text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/40 hover:text-primary",
                      )}
                    >
                      {opt.name}
                    </button>
                  );
                })}
                {chipOptions.length > 3 && (
                  <span className="text-[9.5px] font-semibold text-slate-400 tabular-nums">
                    +{fa(chipOptions.length - 3)}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Key Category Attribute Pills (Catalog Mode) */}
        {isCatalog && specHighlights.length > 0 && (
          <div className="mt-2 hidden sm:flex flex-wrap gap-1">
            {specHighlights.map((spec) => (
              <span
                key={spec.label}
                className="inline-flex max-w-full items-center gap-1 truncate rounded-md bg-slate-100/80 px-1.5 py-0.5 text-[10px] text-slate-600"
              >
                <span className="text-slate-400">{spec.label}:</span>
                <span className="truncate font-semibold text-slate-700">{spec.value}</span>
              </span>
            ))}
          </div>
        )}

        {/* ---------- Price Anchor + High-Conversion CTA ---------- */}
        <div className="mt-auto pt-2.5 sm:pt-3">
          <div
            className={cn(
              "border-t border-slate-100 pt-2.5",
              isCatalog ? "space-y-2.5" : "flex items-end justify-between gap-2",
            )}
          >
            {/* Price Block */}
            <div
              className="min-w-0 text-right"
              itemProp="offers"
              itemScope
              itemType="https://schema.org/Offer"
            >
              <meta itemProp="priceCurrency" content="IRR" />
              <meta itemProp="price" content={String(Math.round(finalPrice * 10))} />
              <link
                itemProp="availability"
                href={
                  isOutOfStock
                    ? "https://schema.org/OutOfStock"
                    : "https://schema.org/InStock"
                }
              />

              {isOutOfStock ? (
                <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-400">
                  ناموجود
                </span>
              ) : (
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    {isDiscount ? (
                      <span className="text-[10px] sm:text-[11px] text-slate-400 line-through leading-tight tabular-nums">
                        {fa(originalPrice)}
                      </span>
                    ) : (
                      isCatalog && (
                        <span className="inline-flex items-center gap-0.5 text-[9.5px] font-medium text-emerald-600">
                          <ShieldCheck className="h-3 w-3" />
                          اصالت کالا
                        </span>
                      )
                    )}
                    {isCatalog && isDiscount && savingsAmount > 0 && (
                      <span className="hidden sm:inline-flex items-center rounded-md bg-rose-50 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-600 tabular-nums">
                        {fa(savingsAmount)} تومان سود
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-[13.5px] sm:text-[16px] font-black tracking-tight text-slate-950 leading-none tabular-nums">
                      {fa(finalPrice)}
                    </span>
                    <span className="text-[9.5px] sm:text-[11px] font-semibold text-slate-500">
                      تومان
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Action CTA */}
            {!isOutOfStock &&
              (isCatalog ? (
                <button
                  type="button"
                  onClick={handleAddToBasket}
                  aria-label="افزودن به سبد خرید"
                  className={cn(
                    "flex h-8 sm:h-9 w-full items-center justify-center gap-1.5 rounded-xl text-[11px] sm:text-[12px] font-bold transition-all duration-200 active:scale-[0.98]",
                    justAdded
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-900 text-white shadow-sm hover:bg-primary group-hover:bg-primary group-hover:shadow-md group-hover:shadow-primary/20",
                  )}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>به سبد اضافه شد</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>افزودن به سبد</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToBasket}
                  aria-label="افزودن به سبد خرید"
                  className={cn(
                    "flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200 active:scale-95",
                    justAdded
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 group-hover:bg-primary group-hover:text-white group-hover:shadow-sm",
                  )}
                >
                  {justAdded ? (
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  ) : (
                    <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  )}
                </button>
              ))}
          </div>
        </div>
      </div>
    </article>
  );
};

export default memo(ProductCard);
