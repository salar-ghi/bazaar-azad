import React from 'react';
import { Truck, Shield, CreditCard, Headphones, Zap, Award } from 'lucide-react';

const promoItems = [
  { icon: Truck, title: 'ارسال رایگان', subtitle: 'سفارش بالای ۱۰ میلیون تومان', color: 'from-cyan-500 to-blue-500' },
  { icon: Shield, title: 'گارانتی اصالت', subtitle: 'تضمین ۱۰۰٪ اورجینال', color: 'from-emerald-500 to-teal-500' },
  { icon: CreditCard, title: 'پرداخت امن', subtitle: 'درگاه معتبر بانکی', color: 'from-purple-500 to-pink-500' },
  { icon: Headphones, title: 'پشتیبانی ۲۴/۷', subtitle: 'مشاوره تخصصی', color: 'from-orange-500 to-red-500' },
  { icon: Zap, title: 'تحویل سریع', subtitle: 'ارسال اکسپرس', color: 'from-yellow-500 to-amber-500' },
  { icon: Award, title: 'بهترین قیمت', subtitle: 'تضمین قیمت', color: 'from-indigo-500 to-violet-500' },
];

const ElectronicsPromoStrip = () => {
  return (
    <div className="relative overflow-hidden py-6">
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {promoItems.map((item, index) => (
          <div
            key={index}
            className="group flex-shrink-0 flex items-center gap-4 px-6 py-4 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] backdrop-blur-sm"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
              <item.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-800 dark:text-white text-sm">{item.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ElectronicsPromoStrip;
