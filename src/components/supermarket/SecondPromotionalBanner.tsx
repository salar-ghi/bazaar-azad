
import React from 'react';
import { Button } from '@/components/ui/button';

const SecondPromotionalBanner = () => {
  return (
    <section className="py-8 bg-gradient-to-r from-blue-50 to-purple-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 bg-white rounded-xl shadow-md p-6 md:p-10 overflow-hidden">
          <div className="md:w-1/2 space-y-4 text-center md:text-right">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">ارسال رایگان اولین سفارش</h2>
            <p className="text-gray-600">تحویل سریع و رایگان برای اولین خرید شما</p>
            <Button size="lg" className="px-8">استفاده از کد تخفیف</Button>
          </div>
          <div className="md:w-1/2">
            <img 
              src="https://images.unsplash.com/photo-1579113800032-c38bd7635818?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
              alt="تحویل رایگان" 
              className="w-full h-64 object-cover rounded-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SecondPromotionalBanner;
