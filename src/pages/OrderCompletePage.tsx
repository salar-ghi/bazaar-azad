import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Home,
  Loader2,
  Package,
  Printer,
  RefreshCw,
  ShoppingCart,
  XCircle,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { useBasketStore } from '@/store/basketStore';
import { useUserStore } from '@/store/userStore';
import { clearServerBasket, getBasketOwnerId } from '@/lib/services/basketService';
import {
  classifyPaymentState,
  getOrderPaymentStatus,
  isCodPaymentMethod,
  isSafePaymentUrl,
  loadOrder,
  retryOrderPayment,
  type CanonicalPaymentState,
  type OrderPaymentStatusResult,
} from '@/lib/services/orderService';
import { trackActivity } from '@/lib/activity';

interface OrderCompleteLocationState {
  orderId?: string | number;
  orderDate?: string;
  amount?: number;
  authority?: string;
  expiresAt?: string;
  paymentMethod?: string;
}

function formatPersianDate(iso?: string | null): string {
  if (!iso) return new Date().toLocaleDateString('fa-IR');
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return new Date().toLocaleDateString('fa-IR');
  return date.toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

const OrderCompletePage: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locationState = (location.state as OrderCompleteLocationState | null) ?? null;

  const queryOrderId = searchParams.get('orderId')?.trim() || '';
  const queryStatus = searchParams.get('status')?.trim() || '';
  const queryReason = searchParams.get('reason')?.trim() || '';

  const orderId = queryOrderId || (locationState?.orderId != null ? String(locationState.orderId) : '');

  const clearLocalBasket = useBasketStore((state) => state.clearLocalBasket);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const userId = useUserStore((state) => state.user?.id);

  const [paymentData, setPaymentData] = useState<OrderPaymentStatusResult | null>(null);
  const [viewState, setViewState] = useState<'loading' | CanonicalPaymentState | 'error'>(
    orderId ? 'loading' : 'error',
  );
  const [verificationError, setVerificationError] = useState<string | null>(
    orderId ? null : 'شناسه سفارش در آدرس بازگشتی یافت نشد.',
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  const clearedOrderRef = useRef<string | null>(null);
  const trackedPurchaseRef = useRef<string | null>(null);
  const stateMatchesOrder =
    locationState?.orderId != null && String(locationState.orderId) === orderId;

  const verifyStatus = useCallback(
    async (options?: { manual?: boolean; signal?: AbortSignal }) => {
      if (!orderId) {
        setViewState('error');
        setVerificationError('شناسه سفارش در آدرس بازگشتی یافت نشد.');
        return;
      }

      if (options?.manual) {
        setIsRefreshing(true);
      } else {
        setViewState('loading');
      }
      setVerificationError(null);

      try {
        const result = await getOrderPaymentStatus(orderId, options?.signal);
        if (options?.signal?.aborted) return;

        // Enrich missing receipt metadata from the order endpoint if needed
        let enriched = result;
        if (result.amount == null || !result.orderDate) {
          try {
            const ord = await loadOrder(orderId, options?.signal);
            if (!options?.signal?.aborted) {
              enriched = {
                ...result,
                amount: result.amount ?? ord.totalPrice,
                orderDate: result.orderDate ?? ord.orderDate,
                paymentMethod: result.paymentMethod ?? ord.paymentMethod,
                refId: result.refId ?? ord.refId,
                expiresAt: result.expiresAt ?? ord.expiresAt,
              };
            }
          } catch {
            // Keep authoritative status response even if order detail fetch fails
          }
        }

        if (options?.signal?.aborted) return;
        setPaymentData(enriched);
        setViewState(classifyPaymentState(enriched.status));
      } catch (err) {
        if (options?.signal?.aborted) return;

        // Never trust ?status=Completed from URL params when verification fails.
        // Only fall back to Order lookup or same-session COD confirmation.
        try {
          const ord = await loadOrder(orderId, options?.signal);
          if (options?.signal?.aborted) return;
          const classified = classifyPaymentState(ord.status);
          const codFallback =
            isCodPaymentMethod(ord.paymentMethod) &&
            !isCodPaymentMethod(queryStatus)
              ? 'success'
              : isCodPaymentMethod(ord.paymentMethod)
                ? 'success'
                : classified;
          setPaymentData({
            orderId: ord.id,
            status: isCodPaymentMethod(ord.paymentMethod) ? 'cod' : ord.status,
            amount: ord.totalPrice,
            orderDate: ord.orderDate,
            paymentMethod: ord.paymentMethod,
            refId: ord.refId,
            expiresAt: ord.expiresAt,
          });
          setViewState(codFallback);
          return;
        } catch {
          // If this exact navigation came straight from CheckoutPage COD creation, honor COD state
          if (
            stateMatchesOrder &&
            isCodPaymentMethod(locationState?.paymentMethod) &&
            isCodPaymentMethod(queryStatus)
          ) {
            setPaymentData({
              orderId,
              status: 'cod',
              amount: locationState?.amount,
              orderDate: locationState?.orderDate,
              paymentMethod: 'cod',
            });
            setViewState('success');
            return;
          }
        }

        setViewState('error');
        setVerificationError(
          err instanceof Error
            ? 'دریافت وضعیت پرداخت از سرور با خطا مواجه شد. لطفاً دوباره بررسی کنید.'
            : 'امکان تأیید وضعیت پرداخت وجود ندارد.',
        );
      } finally {
        if (!options?.signal?.aborted) {
          setIsRefreshing(false);
        }
      }
    },
    [
      locationState?.amount,
      locationState?.orderDate,
      locationState?.paymentMethod,
      orderId,
      queryStatus,
      stateMatchesOrder,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    void verifyStatus({ signal: controller.signal });
    return () => controller.abort();
  }, [verifyStatus]);

  // Clear local basket once per verified successful/COD order without risking rollback on 404.
  useEffect(() => {
    if (viewState !== 'success' || !orderId) return;
    if (clearedOrderRef.current !== orderId) {
      clearedOrderRef.current = orderId;
      clearLocalBasket();
      const ownerId = getBasketOwnerId(isAuthenticated ? userId : null);
      void clearServerBasket(ownerId).catch(() => undefined);
    }

    const isCodResult =
      isCodPaymentMethod(paymentData?.status) ||
      isCodPaymentMethod(paymentData?.paymentMethod);

    if (!isCodResult && trackedPurchaseRef.current !== orderId) {
      trackedPurchaseRef.current = orderId;
      trackActivity({
        eventType: 'purchase',
        entityType: 'order',
        entityId: orderId,
        value: paymentData?.amount ?? 0,
        priority: 'critical',
        dedupeKey: `purchase:${orderId}`,
        dedupeScope: 'session',
        metadata: {
          paymentMethod: paymentData?.paymentMethod ?? 'online',
          verified: true,
        },
      });
    }
  }, [clearLocalBasket, isAuthenticated, orderId, paymentData, userId, viewState]);

  // Countdown timer for PendingPayment orders with an expiration timestamp.
  const effectiveExpiresAt =
    paymentData?.expiresAt ?? (stateMatchesOrder ? locationState?.expiresAt : undefined);

  useEffect(() => {
    if (viewState !== 'pending' || !effectiveExpiresAt) {
      setRemainingMs(null);
      return;
    }
    const target = new Date(effectiveExpiresAt).getTime();
    if (Number.isNaN(target)) {
      setRemainingMs(null);
      return;
    }

    const update = () => setRemainingMs(Math.max(0, target - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [effectiveExpiresAt, viewState]);

  const handleRetryPayment = async () => {
    if (!orderId) return;
    setIsRetrying(true);
    let redirecting = false;
    try {
      const res = await retryOrderPayment(orderId);
      if (isSafePaymentUrl(res.paymentUrl)) {
        redirecting = true;
        setIsRedirecting(true);
        toast.info('در حال انتقال به درگاه پرداخت بانکی...');
        window.location.assign(res.paymentUrl);
        return;
      }
      toast.error('لینک درگاه پرداخت از سرور دریافت نشد.');
    } catch (err) {
      toast.error('خطا در ایجاد مجدد پرداخت', {
        description:
          err instanceof Error ? err.message : 'لطفاً چند لحظه دیگر دوباره تلاش کنید.',
      });
    } finally {
      if (!redirecting) {
        setIsRetrying(false);
      }
    }
  };

  const isCodOrder =
    isCodPaymentMethod(paymentData?.status) ||
    isCodPaymentMethod(paymentData?.paymentMethod);
  const displayOrderId = paymentData?.orderId || orderId;
  const displayAmount = paymentData?.amount;
  const displayDate = formatPersianDate(paymentData?.paidAt ?? paymentData?.orderDate);
  const displayRefId = !isCodOrder ? paymentData?.refId : undefined;
  const failureReason = paymentData?.reason || queryReason || undefined;
  const isCancelledStatus = ['cancelled', 'canceled'].includes(
    String(paymentData?.status ?? '').trim().toLowerCase(),
  );

  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <SEO
        title="نتیجه سفارش"
        description="بررسی وضعیت پرداخت و مشاهده رسید سفارش در بازار آزاد."
        path="/order-complete"
        noindex
      />
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <Card className="max-w-2xl mx-auto p-6 md:p-8 shadow-sm">
            {viewState === 'loading' && (
              <div className="flex flex-col items-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-5">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                </div>
                <h1 className="text-xl md:text-2xl font-bold mb-2">
                  در حال بررسی و تأیید وضعیت پرداخت...
                </h1>
                <p className="text-sm text-gray-600 max-w-md">
                  لطفاً چند لحظه صبر کنید و صفحه را نبندید. وضعیت پرداخت مستقیماً از سرور استعلام می‌شود.
                </p>
              </div>
            )}

            {viewState === 'success' && (
              <>
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle className="h-10 w-10 text-green-600" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2 text-green-800">
                    {isCodOrder
                      ? 'سفارش شما با موفقیت ثبت شد'
                      : 'پرداخت با موفقیت تأیید شد'}
                  </h1>
                  <p className="text-gray-600">
                    {isCodOrder
                      ? 'روش پرداخت: پرداخت در محل. سفارش شما در صف پردازش و ارسال قرار گرفت.'
                      : 'از خرید شما سپاسگزاریم. تراکنش بانکی شما توسط سرور تأیید و ثبت شد.'}
                  </p>
                </div>

                <div className="bg-gray-50 border rounded-xl p-4 sm:p-5 mb-6 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">شماره سفارش</div>
                      <div
                        dir="ltr"
                        className="font-mono text-sm font-bold break-all text-right sm:text-left bg-white border rounded-md px-2.5 py-1.5"
                      >
                        {displayOrderId}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 mb-1">تاریخ ثبت / پرداخت</div>
                      <div className="text-sm font-bold text-gray-900">{displayDate}</div>
                    </div>

                    {displayRefId && (
                      <div>
                        <div className="text-xs text-gray-500 mb-1">کد رهگیری بانکی</div>
                        <div className="text-sm font-bold text-green-700">
                          کد رهگیری:{' '}
                          <span dir="ltr" className="font-mono inline-block">
                            {displayRefId}
                          </span>
                        </div>
                      </div>
                    )}

                    {typeof displayAmount === 'number' && displayAmount > 0 && (
                      <div>
                        <div className="text-xs text-gray-500 mb-1">
                          {isCodOrder ? 'مبلغ قابل پرداخت در محل' : 'مبلغ پرداخت‌شده'}
                        </div>
                        <div className="text-base font-bold text-gray-900">
                          {displayAmount.toLocaleString('fa-IR')} تومان
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border rounded-xl p-4 sm:p-5 mb-6">
                  <h2 className="text-base font-bold mb-4">وضعیت سفارش</h2>
                  <div className="relative space-y-5">
                    <div className="absolute top-2 bottom-2 right-3 w-0.5 bg-gray-200" />
                    <div className="relative flex items-start gap-3">
                      <div className="relative z-10 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-grow">
                        <h3 className="font-medium text-sm">
                          {isCodOrder ? 'ثبت سفارش (پرداخت در محل)' : 'ثبت سفارش و تأیید پرداخت'}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">{displayDate}</p>
                      </div>
                    </div>

                    <div className="relative flex items-start gap-3">
                      <div className="relative z-10 w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                        <Clock className="h-4 w-4 text-gray-500" />
                      </div>
                      <div className="flex-grow">
                        <h3 className="font-medium text-sm">در حال پردازش</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          سفارش شما در حال آماده‌سازی است.
                        </p>
                      </div>
                    </div>

                    <div className="relative flex items-start gap-3">
                      <div className="relative z-10 w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                        <Package className="h-4 w-4 text-gray-500" />
                      </div>
                      <div className="flex-grow">
                        <h3 className="font-medium text-sm">ارسال مرسوله</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          پس از بسته‌بندی، سفارش ارسال خواهد شد.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap justify-between gap-3 print:hidden">
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-4 w-4" />
                    چاپ رسید
                  </Button>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {displayOrderId && (
                      <Button variant="secondary" asChild className="gap-2">
                        <Link to={`/user/orders/${encodeURIComponent(displayOrderId)}`}>
                          <Package className="h-4 w-4" />
                          مشاهده جزئیات سفارش
                        </Link>
                      </Button>
                    )}
                    <Button asChild className="gap-2">
                      <Link to="/">
                        <Home className="h-4 w-4" />
                        بازگشت به صفحه اصلی
                      </Link>
                    </Button>
                  </div>
                </div>
              </>
            )}

            {viewState === 'pending' && (
              <>
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mb-4">
                    <Clock className="h-10 w-10 text-amber-600" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2 text-amber-800">
                    در انتظار تأیید پرداخت
                  </h1>
                  <p className="text-gray-600 max-w-md">
                    سفارش شما ثبت شده است، اما پرداخت هنوز توسط درگاه بانکی تأیید نشده است. سبد خرید شما حفظ شده است.
                  </p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 mb-6 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-amber-700 mb-1">شماره سفارش</div>
                      <div dir="ltr" className="font-mono text-sm font-bold break-all">
                        {displayOrderId}
                      </div>
                    </div>
                    {typeof displayAmount === 'number' && displayAmount > 0 && (
                      <div>
                        <div className="text-xs text-amber-700 mb-1">مبلغ سفارش</div>
                        <div className="text-base font-bold text-gray-900">
                          {displayAmount.toLocaleString('fa-IR')} تومان
                        </div>
                      </div>
                    )}
                  </div>

                  {remainingMs !== null && (
                    <div className="pt-3 border-t border-amber-200 flex items-center justify-between text-sm">
                      <span className="text-amber-800 font-medium">
                        {remainingMs > 0
                          ? 'زمان باقی‌مانده برای تکمیل پرداخت:'
                          : 'مهلت پرداخت فعلی به پایان رسیده است.'}
                      </span>
                      {remainingMs > 0 && (
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-amber-900 bg-white px-2.5 py-1 rounded-md border border-amber-200"
                        >
                          {formatCountdown(remainingMs)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {isRedirecting && (
                  <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-center text-sm font-medium text-primary flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span>در حال انتقال به درگاه پرداخت بانکی...</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                  <Button
                    type="button"
                    onClick={() => void verifyStatus({ manual: true })}
                    disabled={isRefreshing || isRetrying || isRedirecting}
                    className="gap-2"
                  >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    {isRefreshing ? 'در حال بررسی...' : 'بررسی مجدد وضعیت پرداخت'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleRetryPayment()}
                    disabled={isRetrying || isRedirecting}
                    className="gap-2"
                  >
                    {isRetrying || isRedirecting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    {isRedirecting
                      ? 'در حال انتقال به درگاه پرداخت بانکی...'
                      : 'تلاش مجدد برای پرداخت'}
                  </Button>

                  <Button variant="secondary" asChild>
                    <Link to={`/user/orders/${encodeURIComponent(displayOrderId)}`}>
                      مشاهده جزئیات سفارش
                    </Link>
                  </Button>
                </div>
              </>
            )}

            {viewState === 'failed' && (
              <>
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
                    <XCircle className="h-10 w-10 text-red-600" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2 text-red-700">
                    {isCancelledStatus ? 'پرداخت لغو شد' : 'پرداخت ناموفق بود'}
                  </h1>
                  <p className="text-gray-600 max-w-md">
                    متأسفانه پرداخت این سفارش تکمیل نشد. اگر مبلغی از حساب شما کسر شده است، معمولاً ظرف ۷۲ ساعت توسط بانک به حساب شما بازگردانده می‌شود.
                  </p>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-5 mb-6 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-red-700 mb-1">شماره سفارش</div>
                      <div dir="ltr" className="font-mono text-sm font-bold break-all">
                        {displayOrderId}
                      </div>
                    </div>
                    {typeof displayAmount === 'number' && displayAmount > 0 && (
                      <div>
                        <div className="text-xs text-red-700 mb-1">مبلغ سفارش</div>
                        <div className="text-base font-bold text-gray-900">
                          {displayAmount.toLocaleString('fa-IR')} تومان
                        </div>
                      </div>
                    )}
                  </div>
                  {failureReason && (
                    <div className="pt-3 border-t border-red-200 text-sm text-red-800">
                      <span className="font-semibold">دلیل: </span>
                      <span>{failureReason}</span>
                    </div>
                  )}
                </div>

                {isRedirecting && (
                  <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-center text-sm font-medium text-primary flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span>در حال انتقال به درگاه پرداخت بانکی...</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                  <Button
                    type="button"
                    onClick={() => void handleRetryPayment()}
                    disabled={isRetrying || isRedirecting}
                    className="gap-2"
                  >
                    {isRetrying || isRedirecting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    {isRedirecting
                      ? 'در حال انتقال به درگاه پرداخت بانکی...'
                      : 'تلاش مجدد برای پرداخت'}
                  </Button>

                  <Button variant="outline" asChild className="gap-2">
                    <Link to={`/user/orders/${encodeURIComponent(displayOrderId)}`}>
                      <Package className="h-4 w-4" />
                      مشاهده جزئیات سفارش
                    </Link>
                  </Button>

                  <Button variant="secondary" asChild className="gap-2">
                    <Link to="/basket">
                      <ShoppingCart className="h-4 w-4" />
                      بازگشت به سبد خرید
                    </Link>
                  </Button>
                </div>
              </>
            )}

            {viewState === 'error' && (
              <>
                <div className="flex flex-col items-center text-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
                    <AlertTriangle className="h-10 w-10 text-yellow-600" />
                  </div>
                  <h1 className="text-xl md:text-2xl font-bold mb-2 text-gray-900">
                    امکان تأیید وضعیت پرداخت وجود ندارد
                  </h1>
                  <p className="text-sm text-gray-600 max-w-md">
                    {verificationError ||
                      'ارتباط با سرویس بررسی پرداخت برقرار نشد. وضعیت سفارش خود را دوباره بررسی کنید.'}
                  </p>
                </div>

                {displayOrderId && (
                  <div className="bg-gray-50 border rounded-xl p-4 mb-6 text-center">
                    <div className="text-xs text-gray-500 mb-1">شماره سفارش</div>
                    <div dir="ltr" className="font-mono text-sm font-bold break-all">
                      {displayOrderId}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                  {orderId && (
                    <Button
                      type="button"
                      onClick={() => void verifyStatus({ manual: true })}
                      disabled={isRefreshing}
                      className="gap-2"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                      بررسی مجدد وضعیت
                    </Button>
                  )}

                  <Button variant="outline" asChild>
                    <Link to={orderId ? `/user/orders/${encodeURIComponent(orderId)}` : '/user/orders'}>
                      مشاهده سفارش‌های من
                    </Link>
                  </Button>

                  <Button variant="secondary" asChild>
                    <Link to="/">بازگشت به صفحه اصلی</Link>
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      </main>

      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
};

export default OrderCompletePage;
