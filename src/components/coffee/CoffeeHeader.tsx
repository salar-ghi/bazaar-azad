
import React from 'react';
import { Coffee } from 'lucide-react';

const CoffeeHeader: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-amber-100 to-orange-100 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Coffee className="h-8 w-8 text-amber-700" />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">قهوه و کافی</h1>
            <Coffee className="h-8 w-8 text-amber-700" />
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            بهترین دانه‌های قهوه و تجهیزات کافی از سراسر جهان
          </p>
        </div>
      </div>
    </div>
  );
};

export default CoffeeHeader;
