
import React from 'react';
import { Star, Flame, Clock, Gift } from 'lucide-react';

const ToysPromoStrip: React.FC = () => {
  const promos = [
    { icon: Flame, text: 'پرفروش‌ترین‌ها', color: 'from-orange-500 to-red-500', count: '+500' },
    { icon: Star, text: 'برترین برندها', color: 'from-yellow-500 to-amber-500', count: '50+' },
    { icon: Clock, text: 'تازه‌ها', color: 'from-green-500 to-emerald-500', count: 'روزانه' },
    { icon: Gift, text: 'تخفیف ویژه', color: 'from-pink-500 to-rose-500', count: 'تا ۵۰٪' },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-4 mb-8">
      {promos.map((promo, index) => (
        <div 
          key={index}
          className="group flex items-center gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-5 py-3 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105 border border-border/30 cursor-pointer"
        >
          <div className={`p-2 rounded-xl bg-gradient-to-br ${promo.color} group-hover:scale-110 transition-transform duration-300`}>
            <promo.icon className="w-5 h-5 text-white" />
          </div>
          <div className="text-right">
            <p className="font-semibold text-foreground">{promo.text}</p>
            <p className="text-xs text-muted-foreground">{promo.count}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ToysPromoStrip;
