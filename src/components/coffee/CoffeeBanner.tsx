
import React from 'react';
import { Button } from '@/components/ui/button';
import { Coffee, Zap } from 'lucide-react';

const CoffeeBanner: React.FC = () => {
  return (
    <div className="my-10">
      <div className="relative rounded-xl overflow-hidden h-80 shadow-xl">
        <img 
          src="https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=1470&auto=format&fit=crop"
          alt="قهوه و تجهیزات کافی"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-amber-900/80 to-orange-900/60">
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-white max-w-2xl px-8">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Coffee className="h-6 w-6" />
                <h3 className="text-3xl font-bold">دنیای قهوه</h3>
                <Coffee className="h-6 w-6" />
              </div>
              <p className="text-lg mb-6 text-white/90">
                از دانه تا فنجان، همه چیز برای تجربه‌ای عالی
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white">
                  <Zap className="ml-2 h-4 w-4" />
                  مشاهده دانه‌های قهوه
                </Button>
                <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
                  تجهیزات کافی
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoffeeBanner;
