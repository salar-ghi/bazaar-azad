
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle, Clock, Printer, Home } from 'lucide-react';

interface OrderCompleteState {
  orderId?: number | string;
  orderDate?: string;
}

const OrderCompletePage = () => {
  const location = useLocation();
  const state = (location.state as OrderCompleteState | null) ?? null;
  const orderNumber = state?.orderId ? `ORD-${state.orderId}` : 'ثبت‌شده';
  const orderDate = state?.orderDate
    ? new Date(state.orderDate).toLocaleDateString('fa-IR')
    : new Date().toLocaleDateString('fa-IR');
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <Card className="max-w-2xl mx-auto p-6 md:p-8">
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              
              <h1 className="text-2xl md:text-3xl font-bold mb-2">سفارش شما با موفقیت ثبت شد</h1>
              <p className="text-gray-600">
                از خرید شما سپاسگزاریم. جزئیات سفارش به ایمیل شما ارسال شده است.
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-500">شماره سفارش</div>
                  <div className="font-bold">{orderNumber}</div>
                </div>
                
                <div className="md:text-left">
                  <div className="text-sm text-gray-500">تاریخ ثبت سفارش</div>
                  <div className="font-bold">{orderDate}</div>
                </div>
              </div>
            </div>
            
            <div className="border p-4 rounded-lg mb-6">
              <h2 className="text-lg font-bold mb-4">وضعیت سفارش</h2>
              
              <div className="relative">
                <div className="absolute top-0 bottom-0 right-3 w-0.5 bg-gray-200"></div>
                
                <div className="relative flex pb-6">
                  <div className="relative right-3 mr-3">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-medium">ثبت سفارش</h3>
                    <p className="text-sm text-gray-500">سفارش شما با موفقیت ثبت شد.</p>
                  </div>
                  <div className="text-sm text-gray-500">{orderDate}</div>
                </div>
                
                <div className="relative flex pb-6">
                  <div className="relative right-3 mr-3">
                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-gray-500" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium">در حال پردازش</h3>
                    <p className="text-sm text-gray-500">سفارش شما در حال آماده‌سازی است.</p>
                  </div>
                  <div className="text-sm text-gray-500 flex-shrink-0">در انتظار</div>
                </div>
                
                <div className="relative flex">
                  <div className="relative right-3 mr-3">
                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-gray-500" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium">ارسال</h3>
                    <p className="text-sm text-gray-500">سفارش شما آماده ارسال است.</p>
                  </div>
                  <div className="text-sm text-gray-500 flex-shrink-0">در انتظار</div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <Button variant="outline" className="gap-2">
                <Printer className="h-4 w-4" />
                چاپ رسید
              </Button>
              
              <Link to="/" className="flex-grow sm:flex-grow-0">
                <Button className="w-full gap-2">
                  <Home className="h-4 w-4" />
                  بازگشت به صفحه اصلی
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default OrderCompletePage;
