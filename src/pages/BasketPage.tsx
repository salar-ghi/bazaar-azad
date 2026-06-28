
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Trash, Plus, Minus, ArrowRight, Info } from 'lucide-react';
import { useBasketStore } from '@/store/basketStore';
import { useUserStore } from '@/store/userStore';
import ProductCarousel from '@/components/home/ProductCarousel';
import { featuredProducts } from '@/data/mock-data';
import { useToast } from '@/hooks/use-toast';import { toImageSrc } from '@/lib/base64';


const BasketPage = () => {
  const { toast } = useToast();
  const [promoCode, setPromoCode] = useState('');
  
  const basketItems = useBasketStore(state => state.items);
  const updateQuantity = useBasketStore(state => state.updateQuantity);
  const removeItem = useBasketStore(state => state.removeItem);
  const getTotalPrice = useBasketStore(state => state.getTotalPrice);
  const isAuthenticated = useUserStore(state => state.isAuthenticated);
  
  const getOriginalPrice = () => {
    return basketItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  };
  
  const getDiscount = () => {
    return getOriginalPrice() - getTotalPrice();
  };
  
  const handleApplyPromoCode = () => {
    if (!promoCode) {
      toast({
        title: "خطا",
        description: "لطفاً کد تخفیف را وارد کنید.",
        variant: "destructive",
      });
      return;
    }
    
    // In a real app, you would validate the promo code with an API call
    toast({
      title: "کد تخفیف اعمال شد",
      description: "کد تخفیف با موفقیت اعمال شد.",
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={pageSeo['basket'].title} description={pageSeo['basket'].description} path={pageSeo['basket'].path} noindex />
      <Navbar />
      
      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-8">
            <Button variant="ghost" className="gap-2" asChild>
              <Link to="/">
                <ArrowRight className="h-4 w-4" />
                بازگشت به فروشگاه
              </Link>
            </Button>
            <h1 className="text-2xl md:text-3xl font-bold mx-auto">سبد خرید</h1>
          </div>
          
          {basketItems.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Basket Items */}
              <div className="lg:col-span-2 space-y-4">
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    محصولات سبد خرید
                  </h2>
                  
                  <div className="divide-y">
                    {basketItems.map((item) => (
                      <div key={item.id} className="py-4 flex flex-col md:flex-row items-start md:items-center gap-4">
                        <div className="w-20 h-20 rounded-md border overflow-hidden shrink-0">
                          <img src={toImageSrc(item.image)} alt={item.name} className="w-full h-full object-contain" />
                        </div>
                        
                        <div className="flex-grow">
                          <Link to={`/product/${item.id}`} className="text-lg font-medium hover:text-primary transition-colors">
                            {item.name}
                          </Link>
                          <div className="text-sm text-gray-500 mt-1">دسته‌بندی: {item.category}</div>
                        </div>
                        
                        <div className="flex flex-col items-end">
                          <div className="flex items-center gap-2 mb-2">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            
                            <div className="w-12 text-center">{item.quantity}</div>
                            
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="text-left">
                            {item.discountPrice && (
                              <div className="text-sm line-through text-gray-500">
                                {item.price.toLocaleString()} تومان
                              </div>
                            )}
                            <div className="text-lg font-bold">
                              {(item.discountPrice || item.price).toLocaleString()} تومان
                            </div>
                          </div>
                        </div>
                        
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
              
              {/* Order Summary */}
              <div className="lg:col-span-1 space-y-4">
                <Card className="p-6 sticky top-24">
                  <h2 className="text-xl font-bold mb-4">خلاصه سفارش</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-600">قیمت کالاها ({basketItems.length}):</span>
                      <span>{getOriginalPrice().toLocaleString()} تومان</span>
                    </div>
                    
                    {getDiscount() > 0 && (
                      <div className="flex justify-between text-red-500">
                        <span>تخفیف کالاها:</span>
                        <span>{getDiscount().toLocaleString()} تومان</span>
                      </div>
                    )}
                    
                    <div className="border-t pt-3 flex justify-between font-bold">
                      <span>جمع سبد خرید:</span>
                      <span>{getTotalPrice().toLocaleString()} تومان</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mb-4">
                    <Input
                      placeholder="کد تخفیف"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                    />
                    <Button variant="outline" onClick={handleApplyPromoCode}>اعمال</Button>
                  </div>
                  
                  <Link to={isAuthenticated ? "/checkout" : "/auth/login?redirect=/checkout"}>
                    <Button className="w-full">ادامه فرآیند خرید</Button>
                  </Link>
                  
                  <div className="flex items-center text-xs text-gray-500 mt-4">
                    <Info className="h-3 w-3 ml-1" />
                    پس از ثبت سفارش، امکان ویرایش وجود ندارد
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex justify-center items-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                <ShoppingCart className="h-8 w-8 text-gray-500" />
              </div>
              <h2 className="text-xl font-medium mb-2">سبد خرید شما خالی است</h2>
              <p className="text-gray-500 mb-6">می‌توانید با مراجعه به صفحه محصولات، خرید خود را تکمیل کنید.</p>
              <Link to="/">
                <Button>مشاهده محصولات</Button>
              </Link>
            </div>
          )}
          
          {/* Recommended Products */}
          <section className="mt-16">
            <ProductCarousel 
              title="محصولات پیشنهادی برای شما" 
              viewAllLink="/"
              products={featuredProducts.filter(p => !basketItems.some(item => item.id === p.id)).slice(0, 6)}
            />
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default BasketPage;
