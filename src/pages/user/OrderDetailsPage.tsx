
import React, { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { useUserStore, type UserOrder } from '@/store/userStore';
import { ArrowLeft, Package, Truck, Check, Clock, AlertTriangle } from 'lucide-react';
import { toImageSrc } from '@/lib/base64';
import { loadOrder } from '@/lib/services/orderService';


const OrderDetailsPage = () => {
  const { orderId } = useParams();
  const { user, isAuthenticated } = useUserStore();
  const [remoteOrder, setRemoteOrder] = useState<UserOrder | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !orderId) return;
    const controller = new AbortController();
    loadOrder(orderId, controller.signal)
      .then(setRemoteOrder)
      .catch(() => undefined);
    return () => controller.abort();
  }, [isAuthenticated, orderId]);
  
  if (!isAuthenticated) {
    return <Navigate to="/auth/login?redirect=/user/orders" />;
  }

  const order = remoteOrder ?? user?.orders.find(order => order.id === Number(orderId));
  
  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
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

  // Helper function to get status icon based on status
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-6 w-6 text-yellow-500" />;
      case 'processing': return <Package className="h-6 w-6 text-blue-500" />;
      case 'shipped': return <Truck className="h-6 w-6 text-purple-500" />;
      case 'delivered': return <Check className="h-6 w-6 text-green-500" />;
      case 'cancelled': return <AlertTriangle className="h-6 w-6 text-red-500" />;
      default: return <Clock className="h-6 w-6 text-gray-500" />;
    }
  };

  // Helper function to get status text in Persian
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'در انتظار تأیید';
      case 'processing': return 'در حال پردازش';
      case 'shipped': return 'ارسال شده';
      case 'delivered': return 'تحویل شده';
      case 'cancelled': return 'لغو شده';
      default: return status;
    }
  };

  // Helper function to get status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="outline">در انتظار تأیید</Badge>;
      case 'processing': return <Badge className="bg-blue-500">در حال پردازش</Badge>;
      case 'shipped': return <Badge className="bg-yellow-500">ارسال شده</Badge>;
      case 'delivered': return <Badge className="bg-green-500">تحویل شده</Badge>;
      case 'cancelled': return <Badge variant="destructive">لغو شده</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link to="/user/orders" className="flex items-center text-gray-500 hover:text-primary">
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span>بازگشت به لیست سفارش‌ها</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Summary Card */}
          <div className="lg:col-span-1">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>خلاصه سفارش</CardTitle>
                <CardDescription>
                  سفارش #{order.id} - {format(parseISO(order.orderDate), 'yyyy/MM/dd')}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex justify-center py-6">
                  {getStatusIcon(order.status)}
                  <div className="text-center">
                    <div className="mt-4 font-medium text-lg">
                      {getStatusText(order.status)}
                    </div>
                    <div className="text-gray-500 text-sm mt-1">
                      آخرین بروزرسانی: {format(parseISO(order.orderDate), 'HH:mm - yyyy/MM/dd')}
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">تعداد اقلام</span>
                    <span className="font-medium">{order.items.length} عدد</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">تاریخ ثبت</span>
                    <span className="font-medium">{format(parseISO(order.orderDate), 'yyyy/MM/dd')}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">وضعیت</span>
                    <span>{getStatusBadge(order.status)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">روش پرداخت</span>
                    <span className="font-medium">آنلاین</span>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between text-lg">
                    <span className="font-bold">مجموع</span>
                    <span className="font-bold">{order.totalPrice.toLocaleString()} تومان</span>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter>
                <Button className="w-full">پیگیری مرسوله</Button>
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
                  {order.items.map((item, index) => (
                    <div key={item.id} className="flex gap-4">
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
                            {item.price.toLocaleString()} تومان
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
