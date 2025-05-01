
import React from 'react';
import { Link } from 'react-router-dom';
import { HeartOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyFavoritesProps {
  searchTerm: string;
}

const EmptyFavorites: React.FC<EmptyFavoritesProps> = ({ searchTerm }) => {
  return (
    <div className="text-center py-12 bg-white rounded-lg shadow">
      <HeartOff className="h-12 w-12 text-gray-300 mx-auto mb-3" />
      <p className="text-gray-500 font-medium">هیچ محصولی در لیست علاقه‌مندی‌ها وجود ندارد.</p>
      <p className="text-sm text-gray-400 mt-1 mb-4">
        {searchTerm 
          ? "محصولی با عبارت جستجو شده یافت نشد."
          : "برای افزودن محصول به لیست علاقه‌مندی‌ها، روی آیکون قلب در صفحه محصول کلیک کنید."}
      </p>
      <Button asChild>
        <Link to="/">مشاهده محصولات</Link>
      </Button>
    </div>
  );
};

export default EmptyFavorites;
