
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowRight, CreditCard, MapPin, Package, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { toImageSrc } from '@/lib/base64';
import { useBasketStore } from '@/store/basketStore';
import { useUserStore } from '@/store/userStore';
import { submitOrder } from '@/lib/services/orderService';
import { useToast } from '@/hooks/use-toast';


const CheckoutPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [orderNote, setOrderNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [showSummary, setShowSummary] = useState(false);
  
  const basketItems = useBasketStore((state) => state.items);
  const clearBasket = useBasketStore((state) => state.clearBasket);
  const user = useUserStore((state) => state.user);
  
  const getTotalPrice = () => {
    return basketItems.reduce((total, item) => {
      const price = item.discountPrice || item.price;
      return total + (price * item.quantity);
    }, 0);
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    if (!user?.id || basketItems.length === 0) {
      toast({ title: 'خطا', description: 'سبد خرید شما خالی است یا کاربر شناسایی نشد.', variant: 'destructive' });
      return;
    }

    const form = new FormData(e.currentTarget);
    const shippingAddress = [form.get('province'), form.get('city'), form.get('address'), form.get('postalCode')]
      .filter(Boolean)
      .join(' - ');

    try {
      await submitOrder({
        userId: user.id,
        items: basketItems,
        shippingAddress,
        paymentMethod,
        totalPrice: getTotalPrice() + 35000,
      });
      await clearBasket();
      navigate('/order-complete');
    } catch (error) {
      toast({
        title: 'خطا در ثبت سفارش',
        description: error instanceof Error ? error.message : 'امکان ثبت سفارش وجود ندارد.',
        variant: 'destructive',
      });
    }
  };
  
  const getStepTitle = (currentStep: number) => {
    switch(currentStep) {
      case 1: return 'اطلاعات ارسال';
      case 2: return 'روش ارسال';
      case 3: return 'روش پرداخت';
      default: return '';
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={pageSeo['checkout'].title} description={pageSeo['checkout'].description} path={pageSeo['checkout'].path} noindex />
      <Navbar />
      
      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-8">
            <Button variant="ghost" className="gap-2" asChild>
              <Link to="/basket">
                <ArrowRight className="h-4 w-4" />
                بازگشت به سبد خرید
              </Link>
            </Button>
            <h1 className="text-2xl font-bold mx-auto">تکمیل اطلاعات</h1>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <Card className="overflow-hidden mb-6">
                {/* Steps */}
                <div className="bg-muted p-4 border-b">
                  <div className="flex justify-between">
                    {[1, 2, 3].map((s) => (
                      <div 
                        key={s} 
                        className={`flex flex-col items-center ${s < step ? 'text-success' : s === step ? 'text-primary' : 'text-gray-400'}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 text-white ${s < step ? 'bg-green-500' : s === step ? 'bg-primary' : 'bg-gray-300'}`}>
                          {s < step ? <Check className="h-4 w-4" /> : s}
                        </div>
                        <span className="text-xs">{getStepTitle(s)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 relative">
                    <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-300 -translate-y-1/2"></div>
                    <div 
                      className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 transition-all"
                      style={{ width: `${((step - 1) / 2) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                {/* Form Content */}
                <div className="p-6">
                  <form onSubmit={handleSubmit}>
                    {/* Step 1: Shipping Information */}
                    {step === 1 && (
                      <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
                          <MapPin className="h-5 w-5 text-primary" />
                          اطلاعات ارسال
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="firstName" className="block text-sm font-medium mb-1">نام</label>
                            <Input id="firstName" required />
                          </div>
                          
                          <div>
                            <label htmlFor="lastName" className="block text-sm font-medium mb-1">نام خانوادگی</label>
                            <Input id="lastName" required />
                          </div>
                        </div>
                        
                        <div>
                          <label htmlFor="phone" className="block text-sm font-medium mb-1">شماره موبایل</label>
                          <Input id="phone" type="tel" required />
                        </div>
                        
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium mb-1">ایمیل (اختیاری)</label>
                          <Input id="email" type="email" />
                        </div>
                        
                        <div>
                          <label htmlFor="address" className="block text-sm font-medium mb-1">آدرس</label>
                          <Textarea id="address" className="min-h-[100px]" required />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label htmlFor="province" className="block text-sm font-medium mb-1">استان</label>
                            <Input id="province" required />
                          </div>
                          
                          <div>
                            <label htmlFor="city" className="block text-sm font-medium mb-1">شهر</label>
                            <Input id="city" required />
                          </div>
                          
                          <div>
                            <label htmlFor="postalCode" className="block text-sm font-medium mb-1">کد پستی</label>
                            <Input id="postalCode" required />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Step 2: Shipping Method */}
                    {step === 2 && (
                      <div>
                        <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
                          <Package className="h-5 w-5 text-primary" />
                          روش ارسال
                        </h2>
                        
                        <div className="space-y-4">
                          <div className="border rounded-lg p-4 cursor-pointer bg-primary/5">
                            <div className="flex items-center">
                              <input 
                                type="radio" 
                                id="express" 
                                name="shipping" 
                                className="ml-2" 
                                defaultChecked 
                              />
                              <label htmlFor="express" className="flex-grow cursor-pointer">
                                <span className="font-medium">پست پیشتاز</span>
                                <p className="text-sm text-gray-500 mt-1">تحویل بین ۲ تا ۴ روز کاری</p>
                              </label>
                              <span className="font-bold whitespace-nowrap">۳۵,۰۰۰ تومان</span>
                            </div>
                          </div>
                          
                          <div className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50">
                            <div className="flex items-center">
                              <input 
                                type="radio" 
                                id="standard" 
                                name="shipping" 
                                className="ml-2"
                              />
                              <label htmlFor="standard" className="flex-grow cursor-pointer">
                                <span className="font-medium">پست سفارشی</span>
                                <p className="text-sm text-gray-500 mt-1">تحویل بین ۳ تا ۵ روز کاری</p>
                              </label>
                              <span className="font-bold whitespace-nowrap">۲۰,۰۰۰ تومان</span>
                            </div>
                          </div>
                          
                          <div>
                            <label htmlFor="orderNote" className="block text-sm font-medium mb-2">
                              توضیحات سفارش (اختیاری)
                            </label>
                            <Textarea
                              id="orderNote"
                              placeholder="هر توضیح اضافی برای سفارش خود را اینجا بنویسید..."
                              value={orderNote}
                              onChange={(e) => setOrderNote(e.target.value)}
                              className="min-h-[100px]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Step 3: Payment Method */}
                    {step === 3 && (
                      <div>
                        <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
                          <CreditCard className="h-5 w-5 text-primary" />
                          روش پرداخت
                        </h2>
                        
                        <div className="space-y-4">
                          <div 
                            className={`border rounded-lg p-4 cursor-pointer ${paymentMethod === 'online' ? 'bg-primary/5' : 'hover:bg-gray-50'}`}
                            onClick={() => setPaymentMethod('online')}
                          >
                            <div className="flex items-center">
                              <input 
                                type="radio" 
                                id="online" 
                                name="payment" 
                                className="ml-2"
                                checked={paymentMethod === 'online'}
                                onChange={() => setPaymentMethod('online')}
                              />
                              <label htmlFor="online" className="flex-grow cursor-pointer">
                                <span className="font-medium">پرداخت آنلاین</span>
                                <p className="text-sm text-gray-500 mt-1">پرداخت از طریق درگاه بانکی</p>
                              </label>
                            </div>
                          </div>
                          
                          <div 
                            className={`border rounded-lg p-4 cursor-pointer ${paymentMethod === 'cash' ? 'bg-primary/5' : 'hover:bg-gray-50'}`}
                            onClick={() => setPaymentMethod('cash')}
                          >
                            <div className="flex items-center">
                              <input 
                                type="radio" 
                                id="cash" 
                                name="payment" 
                                className="ml-2"
                                checked={paymentMethod === 'cash'}
                                onChange={() => setPaymentMethod('cash')}
                              />
                              <label htmlFor="cash" className="flex-grow cursor-pointer">
                                <span className="font-medium">پرداخت در محل</span>
                                <p className="text-sm text-gray-500 mt-1">پرداخت هنگام دریافت سفارش</p>
                              </label>
                            </div>
                          </div>
                          
                          <div className="mt-8 text-sm text-gray-500 flex items-start gap-2">
                            <input type="checkbox" id="terms" className="mt-1" required />
                            <label htmlFor="terms">
                              با ثبت سفارش، <a href="#" className="text-primary hover:underline">شرایط و قوانین</a> استفاده از سرویس‌های سایت را می‌پذیرم.
                            </label>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex justify-between mt-8">
                      {step > 1 && (
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => setStep(step - 1)}
                        >
                          مرحله قبل
                        </Button>
                      )}
                      
                      <Button type="submit">
                        {step < 3 ? 'مرحله بعد' : 'ثبت سفارش'}
                      </Button>
                    </div>
                  </form>
                </div>
              </Card>
            </div>
            
            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold">خلاصه سفارش</h2>
                  <button 
                    className="text-sm text-gray-500 flex items-center gap-1 lg:hidden"
                    onClick={() => setShowSummary(!showSummary)}
                  >
                    {showSummary ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        بستن
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        مشاهده
                      </>
                    )}
                  </button>
                </div>
                
                <div className={`space-y-4 ${!showSummary && 'hidden lg:block'}`}>
                  {/* Items list */}
                  <div className="space-y-3">
                    {basketItems.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="w-16 h-16 rounded-md border overflow-hidden flex-shrink-0">
                          <img 
                            src={toImageSrc(item.image)} 
                            alt={item.name} 
                            className="w-full h-full object-contain" 
                          />
                        </div>
                        <div className="flex-grow">
                          <div className="text-sm font-medium">{item.name}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            تعداد: {item.quantity}
                          </div>
                          <div className="text-sm font-bold mt-1">
                            {item.discountPrice ? (
                              <>
                                <span className="line-through text-xs text-gray-400 ml-2">
                                  {item.price.toLocaleString()}
                                </span>
                                <span>{item.discountPrice.toLocaleString()} تومان</span>
                              </>
                            ) : (
                              <span>{item.price.toLocaleString()} تومان</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <hr />
                  
                  {/* Price details */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>جمع سبد خرید ({basketItems.length} کالا):</span>
                      <span>{getTotalPrice().toLocaleString()} تومان</span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span>هزینه ارسال:</span>
                      <span>۳۵,۰۰۰ تومان</span>
                    </div>
                    
                    <div className="flex justify-between font-bold mt-4 pt-3 border-t">
                      <span>مبلغ قابل پرداخت:</span>
                      <span>{(getTotalPrice() + 35000).toLocaleString()} تومان</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default CheckoutPage;
