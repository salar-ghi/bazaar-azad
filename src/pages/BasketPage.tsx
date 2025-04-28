
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Trash, Plus, Minus, ArrowRight, Info } from 'lucide-react';
import { featuredProducts } from '@/data/mock-data';
import { Product } from '@/types/product';
import ProductCarousel from '@/components/home/ProductCarousel';

interface BasketItem extends Product {
  quantity: number;
}

const BasketPage = () => {
  const initialItems = featuredProducts.slice(0, 3).map(product => ({
    ...product,
    quantity: 1
  }));
  
  const [basketItems, setBasketItems] = useState<BasketItem[]>(initialItems);
  const [promoCode, setPromoCode] = useState('');
  
  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setBasketItems(items => 
      items.map(item => 
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };
  
  const removeItem = (id: number) => {
    setBasketItems(items => items.filter(item => item.id !== id));
  };
  
  const getTotalPrice = () => {
    return basketItems.reduce((total, item) => {
      const price = item.discountPrice || item.price;
      return total + (price * item.quantity);
    }, 0);
  };
  
  const getOriginalPrice = () => {
    return basketItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  };
  
  const getDiscount = () => {
    return getOriginalPrice() - getTotalPrice();
  };

  return (
    <div className="min-h-screen flex flex-col">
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
                          <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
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
                    <Button variant="outline">اعمال</Button>
                  </div>
                  
                  <Link to="/checkout">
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
