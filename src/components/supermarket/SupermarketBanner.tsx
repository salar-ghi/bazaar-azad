
import React from 'react';
import { Button } from '@/components/ui/button';

const SupermarketBanner = () => {
  return (
    <div className="relative h-[400px] overflow-hidden bg-gradient-to-r from-green-600 to-emerald-600">
      <div className="absolute inset-0 bg-black bg-opacity-20"></div>
      <div className="container mx-auto px-4 h-full flex items-center">
        <div className="max-w-lg text-white relative z-10 text-right">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">سوپرمارکت آنلاین</h1>
          <p className="text-lg md:text-xl mb-6 text-white/90">
            خرید آسان و سریع مواد غذایی، لبنیات، پروتئینی‌ها و دیگر محصولات روزانه با تحویل در همان روز
          </p>
          <div className="flex flex-wrap gap-3 justify-start">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 hover:text-primary">
              جدید‌ترین محصولات
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20 hover:text-white">
              پرفروش‌ترین‌ها
            </Button>
          </div>
        </div>
      </div>
      
      <div className="absolute -bottom-10 right-0 w-full md:w-1/2 h-[400px]">
        <img 
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
          alt="سوپرمارکت آنلاین" 
          className="w-full h-full object-cover opacity-70"
          style={{ objectPosition: 'center 20%' }}
        />
      </div>
    </div>
  );
};

export default SupermarketBanner;
