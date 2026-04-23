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

const ProductCarousel: React.FC<ProductCarouselProps> = ({
  title,
  viewAllLink,
  products,
  variant = 'default',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // In RTL, scrolling "next" (visually left) means a NEGATIVE scrollLeft delta.
  // Browsers normalize this so we use a single positive amount and flip the sign
  // based on the user's intent (left = next, right = previous in RTL).
  const scroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const amount = 320;
    container.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <div
      dir="rtl"
      className={cn(
        'py-10',
        variant === 'special' &&
          'bg-gradient-to-l from-primary/5 to-secondary/5 rounded-2xl',
      )}
    >
      <div className="container mx-auto px-4">
        {/* Header — RTL order:
            [ View all ]  ............  [ Title ]  [ Arrows ] */}
        <div className="flex justify-between items-center mb-8" dir="rtl">
          {/* Right side: title + (optional) badge */}
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold">{title}</h2>
            {variant === 'special' && (
              <span className="inline-block bg-primary/10 text-primary text-xs px-3 py-1 rounded-full">
                ویژه
              </span>
            )}
          </div>

          {/* Center spacer */}
          <Link
            to={viewAllLink}
            className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
          >
            مشاهده همه
          </Link>

          {/* Left side: arrows */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => scroll('right')}
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full shadow-sm"
              aria-label="قبلی"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
            <Button
              onClick={() => scroll('left')}
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full shadow-sm"
              aria-label="بعدی"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Cards row — natural RTL flow: items start from the RIGHT */}
        <div
          ref={scrollContainerRef}
          dir="rtl"
          className="overflow-x-auto scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div className="flex gap-5 min-w-max pb-4 px-2">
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
