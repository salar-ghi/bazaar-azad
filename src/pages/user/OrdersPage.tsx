
import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format, parseISO } from 'date-fns';
import { useUserStore, type UserOrder } from '@/store/userStore';
import { Package, Eye, Calendar, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toImageSrc } from '@/lib/base64';
import { getOrderStatusLabel, loadUserOrders } from '@/lib/services/orderService';
import {


  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OrdersPage = () => {
  const { user, isAuthenticated } = useUserStore();
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<UserOrder[]>(user?.orders ?? []);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;
    const controller = new AbortController();
    loadUserOrders(user.id, controller.signal)
      .then((items) => {
        setOrders(items);
        setOrdersError(null);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setOrdersError(error instanceof Error ? error.message : 'خطا در دریافت سفارش‌ها');
          setOrders(user.orders ?? []);
        }
      });
    return () => controller.abort();
  }, [isAuthenticated, user]);
  
  if (!isAuthenticated) {
    return <Navigate to="/auth/login?redirect=/user/orders" />;
  }
  
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <SEO
          title="سفارش‌های من"
          description="مشاهده تاریخچه و وضعیت سفارش‌ها در بازار آزاد."
          path="/user/orders"
          noindex
        />
        <p>در حال بارگذاری...</p>
      </div>
    );
  }
  
  const filteredOrders = orders
    .filter(order => 
      statusFilter === "all" || order.status === statusFilter
    )
    .filter(order => 
      order.items.some(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      ) || 
      String(order.id).includes(searchTerm)
    )
    .sort((a, b) => parseISO(b.orderDate).getTime() - parseISO(a.orderDate).getTime());

  // Helper function to get badge color based on status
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
    <div className="min-h-screen flex flex-col">
      <SEO
        title="سفارش‌های من"
        description="مشاهده تاریخچه و وضعیت سفارش‌ها در بازار آزاد."
        path="/user/orders"
        noindex
      />
      <Navbar />
      
      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary/90 to-secondary/80 text-white p-6 rounded-xl mb-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold mb-2">سفارش‌های من</h1>
                <p className="opacity-90">تاریخچه سفارش‌ها و وضعیت آنها</p>
              </div>
              <div className="mt-4 md:mt-0">
                <Calendar className="h-12 w-12 opacity-80" />
              </div>
            </div>
          </div>
          
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                <div className="relative flex-grow max-w-sm">
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="جستجو در سفارش‌ها..."
                    className="pl-10"
                  />
                  <Eye className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-5 w-5 text-gray-500" />
                  <span className="text-sm text-gray-600">وضعیت:</span>
                  <Select
                    value={statusFilter}
                    onValueChange={setStatusFilter}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="همه سفارش‌ها" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">همه سفارش‌ها</SelectItem>
                      <SelectItem value="PendingPayment">در انتظار پرداخت</SelectItem>
                      <SelectItem value="PaymentFailed">پرداخت ناموفق</SelectItem>
                      <SelectItem value="Completed">پرداخت‌شده</SelectItem>
                      <SelectItem value="pending">در انتظار تأیید</SelectItem>
                      <SelectItem value="processing">در حال پردازش</SelectItem>
                      <SelectItem value="shipped">ارسال شده</SelectItem>
                      <SelectItem value="delivered">تحویل شده</SelectItem>
                      <SelectItem value="cancelled">لغو شده</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {ordersError && (
            <div className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
              اتصال به سرویس سفارش برقرار نشد؛ سفارش‌های ذخیره‌شده محلی نمایش داده می‌شود.
            </div>
          )}

          {filteredOrders.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredOrders.map((order) => (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="bg-gray-50 py-3 px-4">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <CardTitle className="text-base font-medium flex items-center">
                          <Package className="h-4 w-4 ml-1 shrink-0" />
                          سفارش{' '}
                          <span dir="ltr" className="font-mono text-xs mr-1">
                            #{order.id}
                          </span>
                        </CardTitle>
                        <span className="text-sm text-gray-500">
                          {format(parseISO(order.orderDate), 'yyyy/MM/dd')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(order.status)}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      {order.items.slice(0, 2).map((item, index) => (
                        <div key={item.id}>
                          <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded border overflow-hidden shrink-0 bg-gray-50 flex items-center justify-center">
                              <img 
                                src={toImageSrc(item.image)} 
                                alt={item.name}
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="flex-grow">
                              <Link 
                                to={`/product/${item.productId}`}
                                className="text-sm font-medium hover:text-primary"
                              >
                                {item.name}
                              </Link>
                              <div className="flex justify-between mt-2 text-sm">
                                <span className="text-gray-500">تعداد: {item.quantity}</span>
                                <span className="font-medium">
                                  {item.price.toLocaleString()} تومان
                                </span>
                              </div>
                            </div>
                          </div>
                          {index < order.items.length - 1 && index < 1 && (
                            <Separator className="my-3" />
                          )}
                        </div>
                      ))}
                      
                      {order.items.length > 2 && (
                        <div className="text-center text-sm text-gray-500 mt-2">
                          و {order.items.length - 2} محصول دیگر
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center pt-3 border-t mt-3">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/user/orders/${encodeURIComponent(order.id)}`} className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            <span>مشاهده جزئیات</span>
                          </Link>
                        </Button>
                        <span className="text-lg font-bold">
                          {order.totalPrice.toLocaleString()} تومان
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">هیچ سفارشی یافت نشد.</p>
              <p className="text-sm text-gray-400 mt-1 mb-4">
                {searchTerm || statusFilter !== "all" 
                  ? "لطفاً معیارهای جستجو را تغییر دهید."
                  : "شما هنوز سفارشی ثبت نکرده‌اید."}
              </p>
              {!searchTerm && statusFilter === "all" && (
                <Button asChild>
                  <Link to="/">خرید محصولات</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default OrdersPage;
