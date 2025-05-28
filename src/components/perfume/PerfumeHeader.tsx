
import React from 'react';
import { Sparkles } from 'lucide-react';

const PerfumeHeader: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-purple-100 to-pink-100 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-purple-600" />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">عطر و ادکلن</h1>
            <Sparkles className="h-8 w-8 text-purple-600" />
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            مجموعه‌ای از بهترین عطرها و ادکلن‌های برندهای معتبر جهان
          </p>
        </div>
      </div>
    </div>
  );
};

export default PerfumeHeader;
