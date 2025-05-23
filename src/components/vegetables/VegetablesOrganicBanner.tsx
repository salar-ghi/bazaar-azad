
import React from 'react';
import { Button } from '@/components/ui/button';

const VegetablesOrganicBanner: React.FC = () => {
  return (
    <div className="my-10">
      <div className="relative rounded-xl overflow-hidden h-64 shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1584559582128-b8be739912e0?q=80&w=1470&auto=format&fit=crop"
          alt="میوه و سبزیجات ارگانیک"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-green-900/70 to-transparent flex items-center">
          <div className="p-8 text-white max-w-md">
            <h3 className="text-2xl font-bold mb-2">میوه‌های ارگانیک</h3>
            <p className="mb-4 text-white/90">محصولات ارگانیک با گواهی سلامت، مستقیم از مزرعه</p>
            <Button className="bg-white text-green-800 hover:bg-white/90">
              مشاهده محصولات ارگانیک
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VegetablesOrganicBanner;
