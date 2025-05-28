
import React from 'react';
import { Button } from '@/components/ui/button';
import { Coffee, Star, Flame } from 'lucide-react';

const CoffeeSecondaryBanner: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
      {/* Premium Beans Banner */}
      <div className="relative rounded-2xl overflow-hidden h-64 shadow-xl">
        <img 
          src="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=1470&auto=format&fit=crop"
          alt="دانه‌های قهوه پریمیوم"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-amber-800/90 to-orange-800/70">
          <div className="h-full flex items-center justify-center p-6">
            <div className="text-center text-white">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Star className="h-5 w-5 text-yellow-400" />
                <h3 className="text-xl font-bold">دانه‌های پریمیوم</h3>
              </div>
              <p className="text-sm mb-4 text-white/90">
                بهترین دانه‌های قهوه از مزارع منتخب
              </p>
              <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                مشاهده کالکشن
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Coffee Equipment Banner */}
      <div className="relative rounded-2xl overflow-hidden h-64 shadow-xl">
        <img 
          src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1470&auto=format&fit=crop"
          alt="تجهیزات کافی"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 to-amber-900/60">
          <div className="h-full flex items-center justify-center p-6">
            <div className="text-center text-white">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Flame className="h-5 w-5 text-orange-400" />
                <h3 className="text-xl font-bold">تجهیزات حرفه‌ای</h3>
              </div>
              <p className="text-sm mb-4 text-white/90">
                ماشین‌های اسپرسو و تجهیزات کافی
              </p>
              <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                خرید تجهیزات
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoffeeSecondaryBanner;
