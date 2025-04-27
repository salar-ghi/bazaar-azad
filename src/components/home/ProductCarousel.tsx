
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';

interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  image: string;
  rating: number;
  category: string;
  isFavorite?: boolean;
  isNew?: boolean;
}

interface ProductCarouselProps {
  title: string;
  viewAllLink: string;
  products: Product[];
  variant?: 'default' | 'special';
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({ title, viewAllLink, products, variant = 'default' }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollAmount = direction === 'left' ? -300 : 300;
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className={cn(
      "py-10",
      variant === 'special' && "bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl"
    )}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Button 
              onClick={() => scroll('left')} 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 rounded-full shadow-sm"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button 
              onClick={() => scroll('right')} 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 rounded-full shadow-sm"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold">{title}</h2>
            {variant === 'special' && (
              <span className="inline-block bg-primary/10 text-primary text-xs px-3 py-1 rounded-full">
                ویژه
              </span>
            )}
          </div>
          
          <Link 
            to={viewAllLink} 
            className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
          >
            مشاهده همه
          </Link>
        </div>
        
        <div 
          ref={scrollContainerRef}
          className="overflow-x-auto scrollbar-hide"
          style={{ direction: 'ltr', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div 
            className="flex flex-row-reverse gap-5 min-w-max pb-4 px-2" 
            style={{ direction: 'rtl' }}
          >
            {products.map(product => (
              <div key={product.id} className="min-w-[300px] max-w-[300px]">
                <ProductCard product={product} variant={variant} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCarousel;
