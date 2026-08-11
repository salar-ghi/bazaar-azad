
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Star, Check, FileText } from 'lucide-react';
import { Product } from '@/types/product';

interface ProductInfoSectionProps {
  product: Product;
  categoryName: string;
  averageRating: number;
  reviewsCount: number;
}

const DEFAULT_HIGHLIGHTS = [
  'گارانتی ۱۸ ماهه',
  'ارسال رایگان',
  '۷ روز ضمانت بازگشت',
];

const ProductInfoSection: React.FC<ProductInfoSectionProps> = ({
  product,
  categoryName,
  averageRating,
  reviewsCount,
}) => {
  const scrollToSpecifications = () => {
    const specsTrigger = document.querySelector('[value="specs"]') as HTMLElement | null;
    if (specsTrigger) {
      specsTrigger.click();
      setTimeout(() => {
        const tabsContainer = document.querySelector('[role="tabpanel"]');
        tabsContainer?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const highlights = product.features?.length ? product.features : DEFAULT_HIGHLIGHTS;
  const brandSlug = product.brand ? encodeURIComponent(product.brand.toLowerCase()) : '';

  return (
    <div className="lg:col-span-4 space-y-6" dir="rtl">
      <div>
        <h1 className="text-lg md:text-2xl font-medium md:font-semibold text-right leading-relaxed mb-4">
          {product.name}
        </h1>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < Math.floor(averageRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-xs md:text-sm text-gray-600">{averageRating.toFixed(1)}</span>
            <span className="text-gray-400">|</span>
            <Link to="#reviews" className="text-primary hover:underline text-xs md:text-sm">
              {reviewsCount} دیدگاه
            </Link>
          </div>
        </div>

        {product.brand && (
          <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 mb-6">
            <span>برند:</span>
            <Link
              to={`/category/${product.category}?brand=${brandSlug}`}
              className="text-primary hover:underline"
            >
              {product.brand}
            </Link>
          </div>
        )}

        {/* Short description */}
        {product.description && (
          <p className="text-xs md:text-sm text-gray-700 leading-7 mb-6 text-right">
            {product.description}
          </p>
        )}

        {/* Features */}
        <div className="space-y-3 mb-6">
          {highlights.slice(0, 8).map((f, i) => (
            <div key={i} className="flex items-start gap-2 text-xs md:text-sm text-gray-700">
              <Check className="h-4 w-4 text-green-500 mt-1 shrink-0" />
              <span>{f}</span>
            </div>
          ))}
        </div>

        {/* Specifications Button */}
        <Button
          variant="outline"
          className="w-full text-xs md:text-sm"
          onClick={scrollToSpecifications}
        >
          <FileText className="h-4 w-4 ml-2" />
          مشاهده مشخصات فنی
        </Button>
      </div>
    </div>
  );
};

export default ProductInfoSection;
