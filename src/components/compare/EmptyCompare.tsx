
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const EmptyCompare: React.FC = () => {
  return (
    <div className="mb-6">
      <Link to="/" className="flex items-center text-gray-500 hover:text-primary">
        <ArrowLeft className="h-4 w-4 mr-1" />
        <span>بازگشت به صفحه اصلی</span>
      </Link>
      
      <Card>
        <CardContent className="py-8 text-center">
          <h2 className="text-xl font-medium mb-2">محصولی برای مقایسه یافت نشد</h2>
          <p className="text-gray-500 mb-4">
            محصولات انتخابی شما یا وجود ندارند یا از دسته‌های متفاوت هستند و قابل مقایسه نیستند.
          </p>
          <Button asChild>
            <Link to="/">مشاهده محصولات</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmptyCompare;
