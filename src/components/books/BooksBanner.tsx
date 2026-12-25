
import React from 'react';
import { BookOpen, Sparkles, Gift, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BooksBanner: React.FC = () => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-900 via-orange-900 to-yellow-900 p-8 md:p-12 mb-8">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 text-8xl">📚</div>
        <div className="absolute bottom-10 right-10 text-8xl">📖</div>
        <div className="absolute top-1/2 left-1/4 text-6xl">✨</div>
        <div className="absolute bottom-1/3 right-1/3 text-5xl">🎓</div>
      </div>
      
      {/* Gradient Overlays */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/30 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-500/30 rounded-full blur-3xl" />
      
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="text-center lg:text-right max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <span className="text-yellow-200 text-sm font-medium">جشنواره کتاب‌خوانی</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
            دنیای کتاب و دانش
            <span className="block text-amber-300 mt-2">در دستان شما</span>
          </h1>
          
          <p className="text-white/80 text-lg mb-6">
            بیش از ۱۰,۰۰۰ عنوان کتاب در تمامی ژانرها با تخفیف‌های ویژه
          </p>
          
          <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
            <Button className="bg-white text-amber-900 hover:bg-amber-100 font-bold rounded-xl px-6 py-3 shadow-xl">
              <Gift className="h-5 w-5 ml-2" />
              تخفیف ۳۰٪ کتاب‌های منتخب
            </Button>
            <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl px-6 py-3">
              مشاهده همه
            </Button>
          </div>
        </div>
        
        {/* Feature Cards */}
        <div className="grid grid-cols-2 gap-4 w-full lg:w-auto">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
            <div className="w-12 h-12 bg-amber-500/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <BookOpen className="h-6 w-6 text-amber-300" />
            </div>
            <h3 className="text-white font-bold text-sm">+۱۰,۰۰۰</h3>
            <p className="text-white/60 text-xs">عنوان کتاب</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
            <div className="w-12 h-12 bg-orange-500/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Truck className="h-6 w-6 text-orange-300" />
            </div>
            <h3 className="text-white font-bold text-sm">ارسال رایگان</h3>
            <p className="text-white/60 text-xs">خرید بالای ۱۰ میلیون تومان</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
            <div className="w-12 h-12 bg-yellow-500/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Gift className="h-6 w-6 text-yellow-300" />
            </div>
            <h3 className="text-white font-bold text-sm">تخفیف ویژه</h3>
            <p className="text-white/60 text-xs">تا ۳۰٪</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
            <div className="w-12 h-12 bg-rose-500/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Sparkles className="h-6 w-6 text-rose-300" />
            </div>
            <h3 className="text-white font-bold text-sm">کتاب‌های جدید</h3>
            <p className="text-white/60 text-xs">هر هفته</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BooksBanner;
