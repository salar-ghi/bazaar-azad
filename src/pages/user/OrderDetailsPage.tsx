import React, { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { useUserStore, type UserOrder } from '@/store/userStore';
import {
  ArrowRight,
  Package,
  Truck,
  Check,
  Clock,
  AlertTriangle,
  CreditCard,
  Loader2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { toImageSrc } from '@/lib/base64';
import {
  getOrderPaymentStatus,
  getOrderStatusLabel,
  isCodPaymentMethod,
  isRetryableOrderStatus,
  isSafePaymentUrl,
  loadOrder,
  retryOrderPayment,
  type OrderPaymentStatusResult,
} from '@/lib/services/orderService';

function formatOrderDate(value: string | undefined, pattern: string): string {
  if (!value) return '—';
  try {
    const parsed = parseISO(value);
    if (Number.isNaN(parsed.getTime())) return '—';
    return format(parsed, pattern);
  } catch {
    return '—';
  }
}

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  const { user, isAuthenticated } = useUserStore();
  const [remoteOrder, setRemoteOrder] = useState<UserOrder | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<OrderPaymentStatusResult | null>(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState<boolean>(Boolean(orderId));
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !orderId) {
      setIsLoadingOrder(false);
      return;
    }
    const controller = new AbortController();
    setIsLoadingOrder(true);

    Promise.allSettled([
      loadOrder(orderId, controller.signal),
      getOrderPaymentStatus(orderId, controller.signal),
    ]).then(([orderRes, paymentRes]) => {
      if (controller.signal.aborted) return;
      if (orderRes.status === 'fulfilled') {
        setRemoteOrder(orderRes.value);
      }
      if (paymentRes.status === 'fulfilled') {
        setPaymentInfo(paymentRes.value);
      }
      setIsLoadingOrder(false);
    });

    return () => controller.abort();
  }, [isAuthenticated, orderId]);

  if (!isAuthenticated) {
    return <Navigate to="/auth/login?redirect=/user/orders" />;
  }

  const order =
    remoteOrder ??
    user?.orders.find((o) => String(o.id) === String(orderId));

  const seoElement = (
    <SEO
      title={orderId ? `جزئیات سفارش ${orderId}` : 'جزئیات سفارش'}
      description="مشاهده جزئیات اقلام، روش پرداخت و وضعیت ارسال سفارش در بازار آزاد."
      path={orderId ? `/user/orders/${orderId}` : '/user/orders'}
      noindex
    />
  );

  if (isLoadingOrder && !order) {
    return (
      <div className="min-h-screen flex flex-col" dir="rtl">
        {seoElement}
        <Navbar />
        <main className="flex-grow container mx-auto py-16 px-4 flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-gray-600">در حال دریافت جزئیات سفارش...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col" dir="rtl">
        {seoElement}
        <Navbar />
        <main className="flex-grow container mx-auto py-8 px-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <AlertTriangle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
              <p className="text-lg font-medium mb-2">سفارش مورد نظر یافت نشد</p>
              <p className="text-gray-500 mb-4">شماره سفارش وارد شده صحیح نیست یا دسترسی به آن ندارید.</p>
              <Button asChild>
                <Link to="/user/orders">بازگشت به لیست سفارش‌ها</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const effectiveStatus = paymentInfo?.status ?? order.status;
  const effectivePaymentMethod = paymentInfo?.paymentMethod ?? order.paymentMethod;
  const effectiveRefId = paymentInfo?.refId ?? order.refId;
  const isCod =
    isCodPaymentMethod(effectivePaymentMethod) || isCodPaymentMethod(effectiveStatus);
  const canRetryPayment = !isCod && isRetryableOrderStatus(effectiveStatus);

  const handleRetryPayment = async () => {
    setIsRetrying(true);
    let redirecting = false;
    try {
      const res = await retryOrderPayment(order.id);
      if (isSafePaymentUrl(res.paymentUrl)) {
        redirecting = true;
        toast.info('در حال انتقال به درگاه پرداخت بانکی...');
        window.location.assign(res.paymentUrl);
        return;
      }
      toast.error('لینک درگاه پرداخت از سرور دریافت نشد.');
    } catch (error) {
      toast.error('خطا در ایجاد مجدد پرداخت', {
        description:
          error instanceof Error ? error.message : 'لطفاً دوباره تلاش کنید.',
      });
    } finally {
      if (!redirecting) {
        setIsRetrying(false);
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.trim().toLowerCase()) {
      case 'pendingpayment':
      case 'pending_payment':
      case 'pending':
        return <Clock className="h-6 w-6 text-amber-500" />;
      case 'paymentfailed':
      case 'payment_failed':
        return <XCircle className="h-6 w-6 text-red-500" />;
      case 'completed':
      case 'paid':
      case 'succeeded':
      case 'verified':
      case 'delivered':
        return <Check className="h-6 w-6 text-green-500" />;
      case 'processing':
        return <Package className="h-6 w-6 text-blue-500" />;
      case 'shipped':
        return <Truck className="h-6 w-6 text-purple-500" />;
      case 'cancelled':
      case 'canceled':
        return <AlertTriangle className="h-6 w-6 text-red-500" />;
      default:
        return <Clock className="h-6 w-6 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const label = getOrderStatusLabel(status);
    switch (status.trim().toLowerCase()) {
      case 'pendingpayment':
      case 'pending_payment':
        return <Badge className="bg-amber-500">{label}</Badge>;
      case 'paymentfailed':
      case 'payment_failed':
      case 'cancelled':
      case 'canceled':
        return <Badge variant="destructive">{label}</Badge>;
      case 'completed':
      case 'paid':
      case 'succeeded':
      case 'verified':
      case 'delivered':
        return <Badge className="bg-green-500">{label}</Badge>;
      case 'processing':
        return <Badge className="bg-blue-500">{label}</Badge>;
      case 'shipped':
        return <Badge className="bg-yellow-500">{label}</Badge>;
      default:
        return <Badge variant="outline">{label}</Badge>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      {seoElement}
      <Navbar />

      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link to="/user/orders" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-primary">
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به لیست سفارش‌ها</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Summary Card */}
          <div className="lg:col-span-1">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>خلاصه سفارش</CardTitle>
                <CardDescription className="space-y-1">
                  <span className="block">
                    سفارش:{' '}
                    <span dir="ltr" className="font-mono text-xs break-all">
                      {order.id}
                    </span>
                  </span>
                  <span className="block">
                    {formatOrderDate(order.orderDate, 'yyyy/MM/dd')}
                  </span>
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  {getStatusIcon(effectiveStatus)}
                  <div className="mt-3 font-medium text-lg">
                    {getOrderStatusLabel(effectiveStatus)}
                  </div>
                  <div className="text-gray-500 text-sm mt-1">
                    آخرین بروزرسانی: {formatOrderDate(order.orderDate, 'HH:mm - yyyy/MM/dd')}
                  </div>
                </div>

                {canRetryPayment && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    پرداخت این سفارش هنوز تکمیل نشده است. برای نهایی کردن سفارش، می‌توانید مجدداً پرداخت کنید.
                  </div>
                )}

                <Separator />

                <div>
                  <div className="flex justify-between py-2 text-sm">
                    <span className="text-gray-600">تعداد اقلام</span>
                    <span className="font-medium">{order.items.length} عدد</span>
                  </div>
                  <div className="flex justify-between py-2 text-sm">
                    <span className="text-gray-600">تاریخ ثبت</span>
                    <span className="font-medium">{formatOrderDate(order.orderDate, 'yyyy/MM/dd')}</span>
                  </div>
                  <div className="flex justify-between py-2 text-sm">
                    <span className="text-gray-600">وضعیت</span>
                    <span>{getStatusBadge(effectiveStatus)}</span>
                  </div>
                  <div className="flex justify-between py-2 text-sm">
                    <span className="text-gray-600">روش پرداخت</span>
                    <span className="font-medium">
                      {isCod ? 'پرداخت در محل' : 'آنلاین'}
                    </span>
                  </div>
                  {effectiveRefId && (
                    <div className="flex justify-between py-2 text-sm gap-2">
                      <span className="text-gray-600">کد رهگیری</span>
                      <span dir="ltr" className="font-mono font-medium text-green-700">
                        {effectiveRefId}
                      </span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-lg">
                    <span className="font-bold">مجموع</span>
                    <span className="font-bold">{order.totalPrice.toLocaleString('fa-IR')} تومان</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-2">
                {canRetryPayment ? (
                  <>
                    <Button
                      className="w-full gap-2"
                      onClick={() => void handleRetryPayment()}
                      disabled={isRetrying}
                    >
                      {isRetrying ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CreditCard className="h-4 w-4" />
                      )}
                      {isRetrying ? 'در حال انتقال به درگاه پرداخت بانکی...' : 'پرداخت مجدد'}
                    </Button>
                    <Button variant="outline" className="w-full" asChild>
                      <Link to={`/order-complete?orderId=${encodeURIComponent(order.id)}`}>
                        بررسی وضعیت پرداخت
                      </Link>
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" asChild>
                    <Link to={`/order-complete?orderId=${encodeURIComponent(order.id)}`}>
                      مشاهده رسید سفارش
                    </Link>
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>

          {/* Order Items Card */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>اقلام سفارش</CardTitle>
                <CardDescription>
                  لیست محصولات سفارش داده شده
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-6">
                  {order.items.map((item) => (
                    <div key={`${item.id}-${item.productId}`} className="flex gap-4">
                      <div className="h-24 w-24 rounded border overflow-hidden shrink-0 bg-gray-50 flex items-center justify-center">
                        <img
                          src={toImageSrc(item.image)}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="flex-grow">
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-lg font-medium hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <div className="flex justify-between mt-2">
                          <span className="text-gray-500">تعداد: {item.quantity}</span>
                          <span className="font-medium">
                            {item.price.toLocaleString('fa-IR')} تومان
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderDetailsPage;
