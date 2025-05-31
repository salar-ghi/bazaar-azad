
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

const ProductInfoSection: React.FC<ProductInfoSectionProps> = ({ 
  product, 
  categoryName, 
  averageRating, 
  reviewsCount 
}) => {
  const scrollToSpecifications = () => {
    const specificationsTab = document.querySelector('[value="details"]') as HTMLElement;
    if (specificationsTab) {
      specificationsTab.click();
      setTimeout(() => {
        const tabsContainer = document.querySelector('[role="tabpanel"]');
        if (tabsContainer) {
          tabsContainer.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  return (
    <div className="lg:col-span-4 space-y-6">
      <div>
        <h1 className="text-xl font-medium text-right leading-relaxed mb-4">{product.name}</h1>
        
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.floor(averageRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-sm text-gray-600">{averageRating.toFixed(1)}</span>
            <span className="text-gray-400">|</span>
            <Link to="#reviews" className="text-primary hover:underline text-sm">{reviewsCount} دیدگاه</Link>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <span>برند:</span>
          <Link to={`/category/${product.category}?brand=asus`} className="text-primary hover:underline">ایسوس</Link>
        </div>

        {/* Features */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Check className="h-4 w-4 text-green-500" />
            <span>گارانتی 18 ماهه</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Check className="h-4 w-4 text-green-500" />
            <span>ارسال رایگان</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Check className="h-4 w-4 text-green-500" />
            <span>7 روز ضمانت بازگشت</span>
          </div>
        </div>

        {/* Specifications Button */}
        <Button 
          variant="outline" 
          className="w-full text-sm"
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
