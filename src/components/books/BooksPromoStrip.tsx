
import React from 'react';
import { Star, TrendingUp, Award, Zap } from 'lucide-react';

const BooksPromoStrip: React.FC = () => {
  const promos = [
    { icon: Star, text: 'کتاب‌های پرفروش', color: 'from-yellow-500 to-amber-500' },
    { icon: TrendingUp, text: 'تازه‌های نشر', color: 'from-green-500 to-emerald-500' },
    { icon: Award, text: 'برندگان جوایز ادبی', color: 'from-purple-500 to-violet-500' },
    { icon: Zap, text: 'پیشنهاد ویژه', color: 'from-rose-500 to-pink-500' },
  ];

  return (
    <div className="mb-8 overflow-x-auto scrollbar-hide">
      <div className="flex gap-4 min-w-max pb-2">
        {promos.map((promo, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r ${promo.color} text-white cursor-pointer hover:scale-105 transition-transform duration-300 shadow-lg`}
          >
            <promo.icon className="h-5 w-5" />
            <span className="font-medium text-sm whitespace-nowrap">{promo.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BooksPromoStrip;
