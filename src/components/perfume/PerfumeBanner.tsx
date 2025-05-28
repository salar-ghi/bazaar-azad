
import React from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Heart } from 'lucide-react';

const PerfumeBanner: React.FC = () => {
  return (
    <div className="my-10">
      <div className="relative rounded-xl overflow-hidden h-80 shadow-xl">
        <img 
          src="https://images.unsplash.com/photo-1649972904349-6e44c42644a7?q=80&w=1470&auto=format&fit=crop"
          alt="عطرهای لوکس"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/80 to-pink-900/60">
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-white max-w-2xl px-8">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Sparkles className="h-6 w-6" />
                <h3 className="text-3xl font-bold">مجموعه عطرهای لوکس</h3>
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="text-lg mb-6 text-white/90">
                از بهترین برندهای جهان با تخفیف‌های ویژه
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white">
                  <Heart className="ml-2 h-4 w-4" />
                  مشاهده کالکشن زنانه
                </Button>
                <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
                  مشاهده کالکشن مردانه
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerfumeBanner;
