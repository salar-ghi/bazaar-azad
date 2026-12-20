
import React from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Package, ChevronRight, Eye } from 'lucide-react';
import { UserOrder } from '@/store/userStore';
import { getOrderStatusLabel } from '@/lib/services/orderService';
import { cn } from '@/lib/utils';import { toImageSrc } from '@/lib/base64';


interface UserOrdersProps {
  orders: UserOrder[];
}

const UserOrders: React.FC<UserOrdersProps> = ({ orders }) => {
  // Helper function to get badge color based on status
  const getStatusBadge = (status: UserOrder['status']) => {
    const label = getOrderStatusLabel(status);
    switch (String(status).trim().toLowerCase()) {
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
    <div className="space-y-6" dir='rtl'>
      <h2 className="text-xl font-bold">سفارش‌های من</h2>
      
      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="bg-gray-50 py-3 px-4">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <CardTitle className="text-base font-medium flex items-center">
                      <Package className="h-4 w-4 ml-1" />
                      سفارش #{order.id}
                    </CardTitle>
                    <span className="text-sm text-gray-500">
                      {format(parseISO(order.orderDate), 'yyyy/MM/dd')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(order.status)}
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/user/orders/${encodeURIComponent(order.id)}`} className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span className="hidden sm:inline">مشاهده جزئیات</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-4">
                <div className="space-y-4">
                  {order.items.slice(0, 2).map((item, index) => (
                    <div key={item.id}>
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded border overflow-hidden shrink-0">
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
                    <span className="text-gray-700">مجموع:</span>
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
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">هنوز سفارشی ثبت نکرده‌اید.</p>
          <p className="text-sm text-gray-400 mt-1">
            برای خرید محصولات، به صفحه فروشگاه مراجعه کنید.
          </p>
          <Button className="mt-4" asChild>
            <Link to="/">مشاهده محصولات</Link>
          </Button>
        </div>
      )}
    </div>
  );
};

export default UserOrders;
