
import React from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Crown, Gem } from 'lucide-react';

const PerfumeSecondaryBanner: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-10">
      {/* Luxury Collection Banner */}
      <div className="lg:col-span-2 relative rounded-2xl overflow-hidden h-80 shadow-xl">
        <img 
          src="https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=1470&auto=format&fit=crop"
          alt="کالکشن لوکس"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/85 to-pink-900/70">
          <div className="h-full flex items-center justify-center p-8">
            <div className="text-center text-white max-w-md">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Crown className="h-6 w-6 text-yellow-400" />
                <h3 className="text-2xl font-bold">کالکشن لوکس</h3>
                <Crown className="h-6 w-6 text-yellow-400" />
              </div>
              <p className="text-lg mb-6 text-white/90">
                عطرهای اصل از معتبرترین برندهای جهان
              </p>
              <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-semibold">
                <Gem className="ml-2 h-4 w-4" />
                مشاهده کالکشن
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Special Offer Banner */}
      <div className="relative rounded-2xl overflow-hidden h-80 shadow-xl">
        <img 
          src="https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?q=80&w=1470&auto=format&fit=crop"
          alt="پیشنهاد ویژه"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-pink-800/80 to-purple-900/90">
          <div className="h-full flex items-center justify-center p-6">
            <div className="text-center text-white">
              <Sparkles className="h-8 w-8 text-pink-300 mx-auto mb-3" />
              <h3 className="text-xl font-bold mb-2">تخفیف ویژه</h3>
              <div className="text-3xl font-bold text-pink-300 mb-2">۵۰٪</div>
              <p className="text-sm text-white/90 mb-4">
                برای عطرهای منتخب
              </p>
              <Button size="sm" className="bg-pink-500 hover:bg-pink-600 text-white">
                خرید فوری
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerfumeSecondaryBanner;
