
import React, { Suspense, lazy, useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Truck, Shield, ShieldCheck, RotateCcw, Gift, Zap, Star, 
  Heart, Share2, ChevronLeft, Check, ListChecks, ChevronDown,
  MessageCircle, Package, Clock, Sparkles, BookOpen
} from 'lucide-react';
import { formatWarrantyLabel } from '@/lib/category-mappers';



import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import ProductSpecifications from '@/components/product/ProductSpecifications';
import { ProductIntroductionRenderer } from '@/components/product/ProductIntroductionRenderer';
import ProductImageSection from '@/components/product/ProductImageSection';
import ProductPurchaseBox from '@/components/product/ProductPurchaseBox';
import ProductDetailsSkeleton from '@/components/product/ProductDetailsSkeleton';
import LazySection from '@/components/common/LazySection';

import SEO, { resolveAbsoluteImageUrl } from '@/components/seo/SEO';

const ProductReviews = lazy(() => import('@/components/product/ProductReviews'));
const ProductRecommendations = lazy(
  () => import('@/components/product/ProductRecommendations'),
);
import {
  buildProductTitle,
  buildProductDescription,
  buildProductJsonLd,
  buildBreadcrumbJsonLd,
  buildProductKeywords,
  getProductFinalPriceToman,
  getProductOldPriceToman,
  isProductSeoInStock,
  localizeCategory,
} from '@/lib/product-seo';
import { useReviewStore, type Review } from '@/store/reviewStore';
import { useBrowsingHistoryStore } from '@/store/browsingHistoryStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useProductData } from '@/hooks/useProductData';
import {
  useAllProducts,
  useCachedCatalogProducts,
  useSimilarProducts,
} from '@/hooks/useProductCatalog';
import type { Product } from '@/types/product';
import { trackActivity } from '@/lib/activity';
import { isProductOutOfStock } from '@/lib/category-mappers';

const EMPTY_REVIEWS: Review[] = [];

/**
 * Mounted lazily inside <LazySection> so visiting a product page fires strictly
 * 1 critical API call (`GET /api/Product/products/{id}/detail`) above the fold.
 * Fetches category peers and (only when < 6 products are cached) the catalog
 * pool strictly after the user scrolls near the bottom of the page.
 */
const DeferredBelowFoldProducts: React.FC<{
  currentProductId: number;
  currentCategory: string;
  currentCategoryId?: number;
  currentBrand?: string;
}> = ({ currentProductId, currentCategory, currentCategoryId, currentBrand }) => {
  const cachedPool = useCachedCatalogProducts();
  const { data: apiSimilar } = useSimilarProducts(currentCategoryId, currentProductId);

  const initialPool = useMemo(() => {
    const byId = new Map<number, Product>();
    for (const p of apiSimilar ?? []) byId.set(p.id, p);
    for (const p of cachedPool) {
      if (!byId.has(p.id)) byId.set(p.id, p);
    }
    return Array.from(byId.values());
  }, [cachedPool, apiSimilar]);

  const needsRemotePool = initialPool.length < 6;
  const { data: apiCatalog } = useAllProducts(needsRemotePool);
  const pool = apiCatalog && apiCatalog.length > 0 ? apiCatalog : initialPool;

  const relatedProducts = useMemo(
    () =>
      (apiSimilar && apiSimilar.length > 0
        ? apiSimilar
        : cachedPool.filter(
            (p) => p.id !== currentProductId && p.category === currentCategory,
          )
      ).slice(0, 8),
    [apiSimilar, cachedPool, currentProductId, currentCategory],
  );

  return (
    <>
      <Suspense
        fallback={
          <div className="h-[360px] rounded-3xl bg-slate-100/70 animate-pulse" />
        }
      >
        <ProductRecommendations
          currentProductId={currentProductId}
          currentCategory={currentCategory}
          currentBrand={currentBrand}
          productsPool={pool}
        />
      </Suspense>

      {relatedProducts.length > 0 && (
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden p-4 sm:p-8 mb-8 border border-gray-100 mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm sm:text-base font-bold text-gray-800">محصولات مشابه</h2>
            <Link
              to={`/category/${currentCategory}`}
              className="text-primary hover:underline text-xs sm:text-sm font-medium flex items-center gap-1"
            >
              مشاهده همه
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </div>
          <ProductCarousel
            compact
            title=""
            viewAllLink={`/category/${currentCategory}`}
            products={relatedProducts}
          />
        </div>
      )}
    </>
  );
};

const categoryNameMap: Record<string, string> = {
  'electronics': 'کالای دیجیتال',
  'fashion': 'مد و پوشاک',
  'home': 'خانه و آشپزخانه',
  'beauty': 'آرایشی و بهداشتی',
  'sports': 'ورزشی',
  'toys': 'اسباب‌بازی',
  'books': 'کتاب و لوازم التحریر',
  'grocery': 'سوپرمارکت',
  'coffee': 'قهوه و کافی',
};


const ProductDetails = () => {
  const { id } = useParams();
  const addToHistory = useBrowsingHistoryStore(state => state.addToHistory);
  const toggleWishlist = useWishlistStore(state => state.toggleItem);
  const [activeTab, setActiveTab] = useState('description');
  const tabsRef = useRef<HTMLDivElement>(null);

  // Fetch live product from backend (seeded with cached summary via placeholderData for instant paint).
  const { data: fullData, isLoading } = useProductData(id);
  const product = fullData?.product;
  const productIdNum = product?.id ?? -1;

  // Subscribe only to this product's wishlist flag & local reviews so unrelated
  // store updates never re-render the entire product page.
  const isLiked = useWishlistStore(state =>
    productIdNum > 0 ? state.items.some(i => i.id === productIdNum) : false,
  );
  const localReviews = useReviewStore(
    state => (productIdNum > 0 ? state.reviews[productIdNum] : undefined) ?? EMPTY_REVIEWS,
  );

  const reviews = useMemo(() => {
    const apiReviews = (fullData?.reviews ?? []).map((r) => ({
      rating: r.rating ?? 0,
    }));
    return [...apiReviews, ...localReviews];
  }, [fullData?.reviews, localReviews]);

  const averageRating = useMemo(
    () =>
      reviews.length > 0
        ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
        : product?.rating || 0,
    [reviews, product?.rating],
  );

  const { allSpecEntries, keyFeatures, totalSpecCount } = useMemo(() => {
    if (!product) {
      return {
        allSpecEntries: [] as [string, string][],
        keyFeatures: [] as [string, string][],
        totalSpecCount: 0,
      };
    }
    const specSource: Record<string, string> =
      product.specifications && Object.keys(product.specifications).length > 0
        ? product.specifications
        : Object.fromEntries(
            Object.entries(product.specs ?? {}).map(([k, v]) => [k, String(v)]),
          );
    const entries = Object.entries(specSource)
      .map(([k, v]) => [k, String(v)] as [string, string])
      .filter(([, v]) => v.trim() !== '');
    return {
      allSpecEntries: entries,
      keyFeatures: entries.slice(0, 4),
      totalSpecCount: entries.length + (product.features?.length ?? 0),
    };
  }, [product]);

  const ratingDistribution = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        percentage: reviews.length
          ? Math.round(
              (reviews.filter((r) => Math.round(r.rating) === stars).length /
                reviews.length) *
                100,
            )
          : 0,
      })),
    [reviews],
  );

  const seoMeta = useMemo(() => {
    if (!product) return null;
    const effectiveProduct: Product = {
      ...product,
      rating: averageRating || product.rating,
      reviewCount: reviews.length || product.reviewCount,
    };
    const priceToman = getProductFinalPriceToman(effectiveProduct);
    const oldPriceToman = getProductOldPriceToman(effectiveProduct);
    const inStock = isProductSeoInStock(effectiveProduct);
    const guarantee = formatWarrantyLabel(effectiveProduct);

    return {
      title: buildProductTitle(effectiveProduct),
      description: buildProductDescription(effectiveProduct),
      image: resolveAbsoluteImageUrl(effectiveProduct.image),
      keywords: buildProductKeywords(effectiveProduct),
      productMeta: {
        id: effectiveProduct.id,
        name: effectiveProduct.name,
        priceToman,
        oldPriceToman,
        inStock,
        guarantee,
      },
      jsonLd: [
        buildProductJsonLd(effectiveProduct),
        buildBreadcrumbJsonLd(effectiveProduct),
      ],
    };
  }, [product, averageRating, reviews.length]);

  const productMetaRef = useRef<{
    id: number;
    category: string;
    hasIntroduction: boolean;
  } | null>(null);
  if (product) {
    productMetaRef.current = {
      id: product.id,
      category: product.category,
      hasIntroduction: Boolean(product.hasIntroduction),
    };
  }

  const handleTabChange = (nextTab: string) => {
    setActiveTab(nextTab);
    if (product) {
      trackActivity({
        eventType: 'product_tab_view',
        entityType: 'product',
        entityId: product.id,
        dedupeKey: `pdp_tab:${product.id}:${nextTab}`,
        dedupeScope: 'route',
        metadata: {
          tab: nextTab,
          hasIntroduction: Boolean(product.hasIntroduction),
        },
      });
    }
  };

  // "Show all attributes" jumps to the specs tab instead of opening a dialog.
  const goToSpecs = () => {
    handleTabChange('specs');
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const goToIntro = () => {
    handleTabChange('description');
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // Scroll to top whenever navigating to a new product so users land on
  // the gallery, not on the bottom of the previous page.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [id]);

  // Track browsing history when product is viewed
  useEffect(() => {
    if (product) {
      addToHistory(product);
    }
  }, [product, addToHistory]);

  // Track PDP view once per visit (deduped per route)
  const viewedProductId = product?.id;
  useEffect(() => {
    if (!product || !viewedProductId) return;
    const effectivePrice =
      product.discountPrice && product.discountPrice > 0
        ? product.discountPrice
        : product.price;
    const isOutOfStock = isProductOutOfStock(product);

    trackActivity({
      eventType: 'product_view',
      entityType: 'product',
      entityId: product.id,
      value: effectivePrice,
      dedupeKey: `pdp_view:${product.id}`,
      dedupeScope: 'route',
      metadata: {
        category: product.category,
        categoryId: product.categoryId,
        brand: product.brand,
        originalPrice: product.price,
        discountPercentage: product.discountPercentage,
        inStock: !isOutOfStock,
        stockQuantity: product.stockQuantity,
        pricingStrategy: product.pricingStrategy,
        hasIntroduction: Boolean(product.hasIntroduction),
        variantCount: product.variants?.length ?? 0,
        rating: product.rating,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewedProductId]);

  // Passive scroll-depth & dwell-time engagement tracker (zero React state updates)
  useEffect(() => {
    if (!viewedProductId) return;
    const enteredAt = Date.now();
    let maxScrollPct = 0;
    let lastCheckedAt = 0;
    let emitted = false;

    const sampleScroll = () => {
      const now = Date.now();
      if (now - lastCheckedAt < 500) return;
      lastCheckedAt = now;
      const doc = document.documentElement;
      const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
      if (pct > maxScrollPct) maxScrollPct = pct;
    };

    const emitEngagement = () => {
      if (emitted) return;
      emitted = true;
      const dwellMs = Date.now() - enteredAt;
      if (dwellMs < 1000) return;
      const scrollBucket =
        maxScrollPct >= 90 ? 100 : maxScrollPct >= 75 ? 75 : maxScrollPct >= 50 ? 50 : maxScrollPct >= 25 ? 25 : 0;
      const meta = productMetaRef.current;
      trackActivity({
        eventType: 'product_engagement',
        entityType: 'product',
        entityId: viewedProductId,
        value: Math.min(dwellMs, 3_600_000),
        priority: 'low',
        metadata: {
          dwellMs: Math.min(dwellMs, 3_600_000),
          maxScrollBucket: scrollBucket,
          category: meta?.category,
          hasIntroduction: meta?.hasIntroduction,
        },
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') emitEngagement();
    };

    window.addEventListener('scroll', sampleScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('scroll', sampleScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      emitEngagement();
    };
  }, [viewedProductId]);

  // Only show full-page skeleton when neither live nor cached summary is available yet
  if (isLoading && !product) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-gray-50" dir="rtl">
        <Navbar />
        <main className="flex-grow">
          <ProductDetailsSkeleton />
        </main>
        <Footer />
      </div>
    );
  }
  
  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <SEO
        title="محصول یافت نشد"
        description="محصول مورد نظر در فروشگاه اینترنتی بازار آزاد یافت نشد."
        path={id ? `/product/${id}` : '/'}
        noindex
      />
      <div className="text-center p-8">
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <Package className="h-12 w-12 text-gray-400" />
        </div>
        <h1 className="text-2xl font-bold mb-4 text-gray-800">محصول یافت نشد</h1>
        <p className="text-gray-600 mb-6">متأسفانه محصول مورد نظر شما یافت نشد.</p>
        <Link to="/" className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors">
          <ChevronLeft className="h-5 w-5" />
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );

  const categoryName = categoryNameMap[product.category] || localizeCategory(product.category) || product.category;
  const handleToggleWishlist = () => toggleWishlist(product);
  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        trackActivity({
          eventType: 'product_share',
          entityType: 'product',
          entityId: product.id,
          metadata: { method: 'native', surface: 'pdp' },
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      trackActivity({
        eventType: 'product_share',
        entityType: 'product',
        entityId: product.id,
        metadata: { method: 'clipboard', surface: 'pdp' },
      });
    } catch {
      /* ignored */
    }
  };

  void allSpecEntries;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-gray-50" dir="rtl">
      {seoMeta && (
        <SEO
          title={seoMeta.title}
          description={seoMeta.description}
          path={`/product/${product.id}`}
          image={seoMeta.image}
          type="product"
          keywords={seoMeta.keywords}
          productMeta={seoMeta.productMeta}
          jsonLd={seoMeta.jsonLd}
        />
      )}
      <Navbar />


      <main className="flex-grow" dir="rtl">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 py-4 text-xs sm:text-sm overflow-x-auto">
            <Link to="/" className="text-gray-500 hover:text-primary transition-colors whitespace-nowrap">خانه</Link>
            <ChevronLeft className="h-4 w-4 text-gray-300 rotate-180" />
            <Link to={`/category/${product.category}`} className="text-gray-500 hover:text-primary transition-colors whitespace-nowrap">{categoryName}</Link>
            <ChevronLeft className="h-4 w-4 text-gray-300 rotate-180" />
            <span className="text-gray-900 font-medium truncate">{product.name}</span>
          </div>

          {/* Main Product Section — premium glassy hero card */}
          <div className="relative mb-8">
            {/* Ambient glow */}
            <div className="pointer-events-none absolute -inset-x-6 -top-8 h-40 bg-gradient-to-l from-primary/15 via-secondary/10 to-transparent blur-3xl rounded-full" />

            <div className="relative bg-white/90 backdrop-blur-xl rounded-[28px] shadow-[0_20px_60px_-24px_rgba(15,23,42,0.28)] ring-1 ring-black/5 overflow-hidden border border-gray-200/80">
              {/* Top accent line */}
              <div className="h-1 w-full bg-gradient-to-l from-primary via-secondary to-accent" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-gray-200/80">
                {/* Image Section */}
                <div className="lg:col-span-5 relative p-4 md:p-5 bg-gradient-to-b from-gray-50/80 to-white">

                  <ProductImageSection product={product} />

                  {/* Floating Actions */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                    <button
                      aria-label="افزودن به علاقه‌مندی"
                      onClick={handleToggleWishlist}
                      className={`p-2.5 rounded-full shadow-md ring-1 ring-black/5 backdrop-blur-sm transition-all duration-300 hover:scale-110 ${
                        isLiked ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      aria-label="اشتراک‌گذاری"
                      onClick={handleShare}
                      className="p-2.5 rounded-full bg-white/90 shadow-md ring-1 ring-black/5 backdrop-blur-sm text-gray-600 hover:bg-blue-50 hover:text-blue-500 transition-all duration-300 hover:scale-110"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                    {product.isNew && (
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-3 py-1 text-[10px] sm:text-xs shadow-sm">
                        <Sparkles className="h-3 w-3 ml-1" />
                        جدید
                      </Badge>
                    )}
                    {product.discountPercentage && (
                      <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 px-3 py-1 text-[10px] sm:text-xs shadow-sm">
                        {product.discountPercentage}% تخفیف
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Info Section */}
                <div className="lg:col-span-4 p-5 md:p-6 bg-white">
                  {/* Category & Brand */}
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <Link
                      to={`/category/${product.category}`}
                      className="text-[10px] sm:text-[11px] font-medium text-primary bg-primary/10 rounded-full px-2.5 py-1 hover:bg-primary/15 transition-colors"
                    >
                      {categoryName}
                    </Link>
                    {product.brand && (
                      <span className="text-[10px] sm:text-[11px] text-gray-600 bg-gray-100 rounded-full px-2.5 py-1">
                        {product.brand}
                      </span>
                    )}
                  </div>

                  {/* Product Name */}
                  <h1 className="text-base sm:text-lg font-semibold text-gray-900 leading-relaxed mb-3">
                    {product.name}
                  </h1>

                  {/* Rating Summary */}
                  <div className="flex items-center gap-2.5 mb-4 rounded-xl bg-amber-50/70 border border-amber-100 px-3 py-2 w-fit">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`h-3.5 w-3.5 ${star <= Math.round(averageRating || product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-gray-800">{(averageRating || product.rating).toFixed(1)}</span>
                    <span className="text-[10px] sm:text-[11px] text-gray-500">({reviews.length} دیدگاه)</span>
                  </div>

                  {/* Warranty Highlight */}
                  {formatWarrantyLabel(product) && (
                    <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/75 px-3.5 py-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] sm:text-[11px] font-medium text-emerald-700/80">
                          گارانتی کالا
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-emerald-900">
                          {formatWarrantyLabel(product)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Key Features (from backend attributes) */}
                  {keyFeatures.length > 0 && (
                    <div className="space-y-2.5 mb-3 rounded-2xl border border-gray-200 bg-gradient-to-b from-gray-50/80 to-white shadow-sm p-3.5">
                      <h3 className="text-[11px] sm:text-xs font-semibold text-gray-800 flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-green-500" />
                        ویژگی‌های کلیدی
                      </h3>
                      <div className="grid grid-cols-1 gap-1.5">
                        {keyFeatures.map(([key, value]) => (
                          <div key={key} className="flex items-start gap-2 text-[11px] sm:text-xs">
                            <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0"></div>
                            <span className="text-gray-400">{key}:</span>
                            <span className="font-medium text-gray-800">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Jump to the specifications tab (no dialog) */}
                  {totalSpecCount > 0 && (
                    <button
                      type="button"
                      onClick={goToSpecs}
                      className="w-full mb-5 flex items-center justify-between rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md hover:bg-gray-50 transition px-3.5 py-2.5"
                    >
                      <span className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-gray-800">
                        <ListChecks className="h-3.5 w-3.5 text-primary" />
                        مشاهده همه ویژگی‌ها و مشخصات
                      </span>
                      <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-gray-500">
                        {totalSpecCount} مورد
                        <ChevronDown className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  )}

                  {/* Short description / intro summary */}
                  {(product.introSummary || product.description) && (
                    <div className="border-t border-gray-100 pt-3.5 space-y-2">
                      <p className="text-[11px] sm:text-xs text-gray-600 leading-relaxed line-clamp-4">
                        {product.introSummary || product.description}
                      </p>
                      {product.hasIntroduction && (
                        <button
                          type="button"
                          onClick={goToIntro}
                          className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-primary hover:underline"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          مشاهده معرفی کامل
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                </div>

                {/* Purchase Box */}
                <div className="lg:col-span-3 bg-gradient-to-br from-gray-100/70 to-white p-4 md:p-5">
                  <ProductPurchaseBox product={product} />
                </div>
              </div>
            </div>
          </div>


          {/* Trust Badges - Pinterest Style */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-3">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <h4 className="text-[11px] sm:text-xs font-semibold text-gray-800 mb-1">ارسال سریع</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500">تحویل در کمتر از 24 ساعت</p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mb-3">
                <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <h4 className="text-[11px] sm:text-xs font-semibold text-gray-800 mb-1">گارانتی اصالت</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500">ضمانت اصل بودن کالا</p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center mb-3">
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <h4 className="text-[11px] sm:text-xs font-semibold text-gray-800 mb-1">ضمانت بازگشت</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500">7 روز ضمانت بازگشت</p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-3">
                <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <h4 className="text-[11px] sm:text-xs font-semibold text-gray-800 mb-1">پشتیبانی 24/7</h4>
              <p className="text-[10px] sm:text-[11px] text-gray-500">پاسخگویی شبانه‌روزی</p>
            </div>
          </div>
          
          {/* Product Details Tabs - Pinterest Card Style */}
          <div ref={tabsRef} className="scroll-mt-4 bg-white rounded-3xl shadow-xl ring-1 ring-black/5 overflow-hidden mb-8 border border-gray-200">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir='rtl'>
              <TabsList className="w-full justify-start border-b border-gray-100 bg-gray-50/50 p-2 gap-2 overflow-x-auto flex-nowrap">
                <TabsTrigger value="description" className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-gray-200 rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 gap-2 text-[11px] sm:text-xs">
                  <BookOpen className="h-4 w-4" />
                  معرفی محصول
                </TabsTrigger>
                <TabsTrigger value="specs" className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-gray-200 rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 gap-2 text-[11px] sm:text-xs">
                  <ListChecks className="h-4 w-4" />
                  مشخصات فنی
                </TabsTrigger>
                <TabsTrigger value="reviews" className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-gray-200 rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 gap-2 text-[11px] sm:text-xs">
                  <MessageCircle className="h-4 w-4" />
                  دیدگاه‌ها ({reviews.length})
                </TabsTrigger>
              </TabsList>

              {/* Description Tab — fully backend driven */}
              <TabsContent value="description" className="p-4 md:p-8">
                <div className="space-y-6" dir="rtl">
                  <ProductIntroductionRenderer
                    blocks={product.contentBlocks}
                    description={product.description}
                  />

                  {(product.features?.length ?? 0) > 0 && (
                    <div className="rounded-2xl border border-gray-200 shadow-sm bg-white p-4 sm:p-5">
                      <h4 className="text-xs sm:text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Check className="h-5 w-5 text-green-500" />
                        ویژگی‌ها
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {product.features!.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-[11px] sm:text-xs text-gray-700">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>

              
              {/* Specifications Tab */}
              <TabsContent value="specs" className="p-4 md:p-8">
                <ProductSpecifications product={product} />
              </TabsContent>

              {/* Reviews Tab */}
              <TabsContent value="reviews" className="p-4 md:p-8">

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  {/* Rating Summary */}
                  <div className="lg:col-span-1">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 sm:p-6 text-center border border-blue-100">
                      <div className="text-3xl sm:text-4xl font-black text-blue-600 mb-2">
                        {(averageRating || product.rating).toFixed(1)}
                      </div>
                      <div className="flex justify-center gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            className={`h-4 w-4 sm:h-5 sm:w-5 ${star <= Math.round(averageRating || product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} 
                          />
                        ))}
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600">از {reviews.length} دیدگاه</p>
                      
                      {/* Rating Distribution */}
                      <div className="mt-6 space-y-2">
                        {ratingDistribution.map((item) => (
                          <div key={item.stars} className="flex items-center gap-2 text-xs sm:text-sm">
                            <span className="w-3 sm:w-4 text-gray-600">{item.stars}</span>
                            <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
                            <Progress value={item.percentage} className="h-2 flex-grow" />
                            <span className="w-8 text-gray-500 text-[10px] sm:text-xs">{item.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Reviews List */}
                  <div className="lg:col-span-3">
                    <LazySection minHeight={260} rootMargin="200px 0px">
                      <Suspense
                        fallback={
                          <div className="h-[260px] rounded-2xl bg-slate-100/70 animate-pulse" />
                        }
                      >
                        <ProductReviews productId={product.id} />
                      </Suspense>
                    </LazySection>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Separator */}
          <div className="w-full border-t border-gray-200 my-8"></div>

          {/* Promotional Banners — evergreen high-trust value propositions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Large Banner */}
            <div className="md:col-span-2 bg-gradient-to-l from-slate-900 via-indigo-950 to-primary rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden group hover:shadow-2xl transition-all duration-500">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24 pointer-events-none"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="h-5 w-5 text-emerald-300" />
                  <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-medium">تضمین بازار آزاد</span>
                </div>
                <h3 className="text-lg sm:text-2xl font-bold mb-2.5 leading-snug">
                  خرید مطمئن با ضمانت اصالت و بهترین قیمت
                </h3>
                <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed mb-6 max-w-xl">
                  تمامی کالاها با تضمین اصالت فیزیکی، بسته‌بندی ایمن و ارسال سراسری به سراسر ایران عرضه می‌شوند.
                </p>
                <Button
                  asChild
                  className="bg-white text-slate-900 hover:bg-slate-100 font-bold px-5 sm:px-7 py-2.5 rounded-xl text-xs sm:text-sm"
                >
                  <Link to={product.category ? `/category/${product.category}` : '/category/electronics'}>
                    مشاهده پرفروش‌ترین کالاها
                  </Link>
                </Button>
              </div>
            </div>

            {/* Small Banners */}
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl p-6 text-white hover:shadow-xl transition-all duration-300">
                <Zap className="h-8 w-8 mb-3" />
                <h4 className="font-bold text-sm sm:text-base mb-1">ارسال رایگان</h4>
                <p className="text-xs sm:text-sm text-emerald-100">خرید بالای ۱۵ میلیون تومان</p>
              </div>

              <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white hover:shadow-xl transition-all duration-300">
                <Star className="h-8 w-8 mb-3" />
                <h4 className="font-bold text-sm sm:text-base mb-1">امتیاز و جایزه</h4>
                <p className="text-xs sm:text-sm text-amber-100">با ثبت دیدگاه امتیاز بگیرید</p>
              </div>
            </div>
          </div>

          {/* Smart Recommendations & Related Products — deferred until scrolled near viewport */}
          <LazySection minHeight={360} rootMargin="300px 0px">
            <DeferredBelowFoldProducts
              currentProductId={product.id}
              currentCategory={product.category}
              currentCategoryId={product.categoryId}
              currentBrand={product.brand}
            />
          </LazySection>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetails;
