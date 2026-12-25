
import React from 'react';
import { Gift, Truck, Clock } from 'lucide-react';

const CoffeePromoStrip: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6 my-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-amber-100 p-3 rounded-full">
            <Gift className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">هدیه ویژه</h4>
            <p className="text-sm text-gray-600">با خرید بالای ۱۰ میلیون تومان</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-amber-100 p-3 rounded-full">
            <Truck className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">ارسال رایگان</h4>
            <p className="text-sm text-gray-600">برای سفارش‌های بالای ۱۰ میلیون تومان</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-amber-100 p-3 rounded-full">
            <Clock className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">ارسال سریع</h4>
            <p className="text-sm text-gray-600">حداکثر ۲۴ ساعت در تهران</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoffeePromoStrip;
