
import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShoppingCart, Trash, Plus, Minus, ArrowRight, Info, Loader2, Tag } from 'lucide-react';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';
import ProductCarousel from '@/components/home/ProductCarousel';
import LazySection from '@/components/common/LazySection';
import PromoCodeBox from '@/components/checkout/PromoCodeBox';
import { useAllProducts, useCachedCatalogProducts } from '@/hooks/useProductCatalog';
import { computeOrderBreakdown } from '@/lib/services/promotionService';
import { toImageSrc } from '@/lib/base64';
import { trackActivity } from '@/lib/activity';

const DeferredBasketSuggestions: React.FC<{ excludeIds: Set<number> }> = ({ excludeIds }) => {
  const cachedCatalog = useCachedCatalogProducts();
  const needsRemote = cachedCatalog.length < 4;
  const { data: remoteCatalog } = useAllProducts(needsRemote);
  const source = cachedCatalog.length >= 4 ? cachedCatalog : (remoteCatalog ?? cachedCatalog);
  const suggested = source.filter((p) => !excludeIds.has(p.id)).slice(0, 8);

  if (suggested.length === 0) return null;

  return (
    <section className="mt-10 sm:mt-14">
      <ProductCarousel
        title="محصولات پیشنهادی برای شما"
        viewAllLink="/"
        products={suggested}
        compact
      />
    </section>
  );
};

const BasketPage = () => {
  const basketItems = useBasketStore(state => state.items);
  const { toast } = useToast();
  const isLoading = useBasketStore(state => state.isLoading);
  const appliedPromoCode = useBasketStore(state => state.appliedPromoCode);
  const promoDiscountAmount = useBasketStore(state => state.promoDiscountAmount);
  const promoEligibleLines = useBasketStore(state => state.promoEligibleLines);
  const promoTaxAmount = useBasketStore(state => state.promoTaxAmount);
  const promoVatRate = useBasketStore(state => state.promoVatRate);
  const hydrateBasket = useBasketStore(state => state.hydrateBasket);
  const updateQuantity = useBasketStore(state => state.updateQuantity);
  const removeItem = useBasketStore(state => state.removeItem);
  const getTotalPrice = useBasketStore(state => state.getTotalPrice);
  const isMerging = useBasketStore(state => state.isMerging);
  const isAuthenticated = useUserStore(state => state.isAuthenticated);
  const userId = useUserStore(state => state.user?.id);
  const isHydratingProfile = useUserStore(state => state.isHydratingProfile);
  const profileHydratedForUserId = useUserStore(
    state => state.profileHydratedForUserId,
  );

  // Sync on BasketPage mount (respecting auth/profile hydration, merge state, and 15s throttle).
  useEffect(() => {
    const normalizedUserId =
      userId !== undefined &&
      userId !== null &&
      String(userId).trim() !== '' &&
      String(userId) !== '0'
        ? String(userId)
        : null;
    if (
      isMerging ||
      (isAuthenticated &&
        normalizedUserId &&
        (isHydratingProfile || profileHydratedForUserId !== normalizedUserId))
    ) {
      return;
    }

    let active = true;
    void (async () => {
      await hydrateBasket(isAuthenticated ? normalizedUserId : null);
      if (!active) return;
      const basketState = useBasketStore.getState();
      trackActivity({
        eventType: 'cart_view',
        entityType: 'cart',
        value: basketState.getTotalPrice(),
        quantity: basketState.getItemsCount(),
        dedupeKey: 'cart_view:page',
        metadata: { surface: 'page' },
      });
    })();
    return () => {
      active = false;
    };
  }, [
    hydrateBasket,
    isAuthenticated,
    userId,
    isMerging,
    isHydratingProfile,
    profileHydratedForUserId,
  ]);

  const basketIds = new Set(basketItems.map((item) => item.id));

  const eligibleLineMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const line of promoEligibleLines) {
      if (line.discountAmount > 0) {
        map.set(line.productId, (map.get(line.productId) ?? 0) + line.discountAmount);
      }
    }
    return map;
  }, [promoEligibleLines]);

  const breakdown = useMemo(
    () =>
      computeOrderBreakdown({
        items: basketItems,
        couponDiscountAmount: appliedPromoCode ? promoDiscountAmount : 0,
        shippingCost: 0,
        taxAmount: appliedPromoCode ? promoTaxAmount : null,
        vatRate: appliedPromoCode ? promoVatRate : null,
      }),
    [appliedPromoCode, basketItems, promoDiscountAmount, promoTaxAmount, promoVatRate],
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={pageSeo['basket'].title} description={pageSeo['basket'].description} path={pageSeo['basket'].path} noindex />
      <Navbar />

      <main className="flex-grow py-5 sm:py-8 bg-gray-50">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex items-center mb-5 sm:mb-8">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs" asChild>
              <Link to="/">
                <ArrowRight className="h-3.5 w-3.5" />
                بازگشت به فروشگاه
              </Link>
            </Button>
            <h1 className="text-base sm:text-xl font-bold mx-auto">سبد خرید</h1>
          </div>

          {isLoading && basketItems.length === 0 ? (
            <div className="flex justify-center py-16 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : basketItems.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
              {/* Basket Items */}
              <div className="lg:col-span-2 space-y-4">
                <Card className="p-3 sm:p-4">
                  <h2 className="text-sm font-bold mb-3 flex items-center gap-1.5">
                    <ShoppingCart className="h-4 w-4" />
                    محصولات سبد خرید
                  </h2>

                  <div className="divide-y">
                    {basketItems.map((item) => (
                      <div key={item.id} className="py-3 flex items-start gap-3">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-md border bg-white overflow-hidden shrink-0">
                          <img
                            src={toImageSrc(item.thumbnailUrl || item.image)}
                            alt={item.name}
                            width={64}
                            height={64}
                            loading="lazy"
                            decoding="async"
                            itemProp="image"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="flex-grow min-w-0">
                          <Link
                            to={`/product/${item.id}`}
                            className="text-[11px] sm:text-xs font-medium leading-5 line-clamp-2 hover:text-primary transition-colors"
                          >
                            {item.name}
                          </Link>
                          {item.category && (
                            <div className="text-[10px] text-gray-500 mt-0.5">دسته‌بندی: {item.category}</div>
                          )}
                          {eligibleLineMap.has(item.id) && (
                            <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                              <Tag className="h-2.5 w-2.5" />
                              شامل {eligibleLineMap.get(item.id)!.toLocaleString('fa-IR')} تومان تخفیف کد
                            </div>
                          )}

                          <div className="flex items-center gap-1.5 mt-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() =>
                                void updateQuantity(item.id, item.quantity - 1).catch((err) =>
                                  toast({
                                    title: 'خطا در به‌روزرسانی سبد خرید',
                                    description: formatBasketErrorMessage(err),
                                    variant: 'destructive',
                                  }),
                                )
                              }
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <div className="w-7 text-center text-[11px] font-medium">{item.quantity}</div>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() =>
                                void updateQuantity(item.id, item.quantity + 1).catch((err) =>
                                  toast({
                                    title: 'خطا در به‌روزرسانی سبد خرید',
                                    description: formatBasketErrorMessage(err),
                                    variant: 'destructive',
                                  }),
                                )
                              }
                            >
                              <Plus className="h-3 w-3" />
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-50 mr-1"
                              onClick={() =>
                                void removeItem(item.id).catch((err) =>
                                  toast({
                                    title: 'خطا در حذف از سبد خرید',
                                    description: formatBasketErrorMessage(err),
                                    variant: 'destructive',
                                  }),
                                )
                              }
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        <div className="text-left shrink-0">
                          {item.discountPrice && (
                            <div className="text-[10px] line-through text-gray-400">
                              {item.price.toLocaleString()}
                            </div>
                          )}
                          <div className="text-xs sm:text-sm font-bold">
                            {(item.discountPrice || item.price).toLocaleString()}
                            <span className="text-[10px] font-normal text-gray-500 mr-1">تومان</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1 space-y-4">
                <Card className="p-3 sm:p-4 sticky top-24">
                  <h2 className="text-sm font-bold mb-3">خلاصه سفارش</h2>

                  <div className="space-y-2 mb-4 text-[11px] sm:text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">قیمت کالاها ({basketItems.length}):</span>
                      <span>{breakdown.originalSubtotal.toLocaleString('fa-IR')} تومان</span>
                    </div>

                    {breakdown.productDiscount > 0 && (
                      <div className="flex justify-between text-red-500">
                        <span>تخفیف کالاها:</span>
                        <span>-{breakdown.productDiscount.toLocaleString('fa-IR')} تومان</span>
                      </div>
                    )}

                    {breakdown.couponDiscount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-medium">
                        <span>تخفیف کد ({appliedPromoCode}):</span>
                        <span>-{breakdown.couponDiscount.toLocaleString('fa-IR')} تومان</span>
                      </div>
                    )}

                    {breakdown.taxAmount > 0 && (
                      <div className="flex justify-between text-gray-600">
                        <span>مالیات بر ارزش افزوده:</span>
                        <span>{breakdown.taxAmount.toLocaleString('fa-IR')} تومان</span>
                      </div>
                    )}

                    <div className="border-t pt-2 flex justify-between font-bold text-xs sm:text-sm">
                      <span>جمع سبد خرید:</span>
                      <span>{breakdown.finalTotal.toLocaleString('fa-IR')} تومان</span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <PromoCodeBox compact />
                  </div>

                  <Link
                    to={isAuthenticated ? '/checkout' : '/auth/login?redirect=/checkout'}
                    onClick={() => {
                      if (!isAuthenticated) {
                        trackActivity({
                          eventType: 'checkout_step',
                          entityType: 'checkout',
                          entityId: '0',
                          value: breakdown.finalTotal || getTotalPrice(),
                          quantity: basketItems.reduce((sum, i) => sum + i.quantity, 0),
                          metadata: { step: 0, stepName: 'auth_gate', requiresLogin: true },
                        });
                      }
                    }}
                  >
                    <Button className="w-full h-9 text-xs">ادامه فرآیند خرید</Button>
                  </Link>

                  <div className="flex items-center text-[10px] text-gray-500 mt-3">
                    <Info className="h-3 w-3 ml-1" />
                    پس از ثبت سفارش، امکان ویرایش وجود ندارد
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <div className="text-center py-14">
              <div className="inline-flex justify-center items-center w-16 h-16 bg-gray-100 rounded-full mb-3">
                <ShoppingCart className="h-7 w-7 text-gray-500" />
              </div>
              <h2 className="text-sm font-medium mb-1.5">سبد خرید شما خالی است</h2>
              <p className="text-xs text-gray-500 mb-5">می‌توانید با مراجعه به صفحه محصولات، خرید خود را تکمیل کنید.</p>
              <Link to="/">
                <Button size="sm" className="text-xs">مشاهده محصولات</Button>
              </Link>
            </div>
          )}

          {/* Recommended Products — deferred until scrolled near viewport */}
          <LazySection minHeight={340} rootMargin="250px 0px">
            <DeferredBasketSuggestions excludeIds={basketIds} />
          </LazySection>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BasketPage;
