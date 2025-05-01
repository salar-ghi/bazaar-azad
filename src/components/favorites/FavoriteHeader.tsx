
import React from 'react';
import { Heart } from 'lucide-react';

const FavoriteHeader: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-red-500/90 to-pink-500/80 text-white p-6 rounded-xl mb-6">
      <div className="flex flex-col md:flex-row justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">محصولات مورد علاقه</h1>
          <p className="opacity-90">محصولاتی که پسندیده‌اید</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Heart className="h-12 w-12 opacity-80" />
        </div>
      </div>
    </div>
  );
};

export default FavoriteHeader;
