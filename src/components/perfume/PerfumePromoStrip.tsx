
import React from 'react';
import { Shield, Award, Heart, Sparkles } from 'lucide-react';

const PerfumePromoStrip: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6 my-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-purple-100 p-3 rounded-full">
            <Shield className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 text-sm">تضمین اصالت</h4>
            <p className="text-xs text-gray-600">۱۰۰٪ اورجینال</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-purple-100 p-3 rounded-full">
            <Award className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 text-sm">برندهای معتبر</h4>
            <p className="text-xs text-gray-600">بیش از ۱۰۰ برند</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-purple-100 p-3 rounded-full">
            <Heart className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 text-sm">مناسب هر سلیقه</h4>
            <p className="text-xs text-gray-600">زنانه و مردانه</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-purple-100 p-3 rounded-full">
            <Sparkles className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 text-sm">بسته‌بندی لوکس</h4>
            <p className="text-xs text-gray-600">آماده هدیه</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerfumePromoStrip;
