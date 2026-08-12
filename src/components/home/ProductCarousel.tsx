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
  /** Narrower cards, used on the product detail page */
  compact?: boolean;
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({
  title,
  viewAllLink,
  products,
  variant = 'default',
  compact = false,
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
        'py-10 relative',
        variant === 'special' &&
          'bg-gradient-to-l from-primary/10 via-fuchsia-50/40 to-secondary/10 rounded-3xl shadow-inner border border-primary/10',
      )}
    >
      <div className="container mx-auto px-4">
        {/* Header — RTL order: [Title/badge] .......... [View all] [Arrows] */}
        <div className="flex justify-between items-center mb-8" dir="rtl">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'inline-block w-1.5 h-8 rounded-full',
                variant === 'special'
                  ? 'bg-gradient-to-b from-primary via-secondary to-primary'
                  : 'bg-primary',
              )}
            />
            <h2 className="text-base md:text-lg font-extrabold tracking-tight bg-gradient-to-l from-gray-900 via-gray-700 to-gray-500 bg-clip-text text-transparent">
              {title}
            </h2>
            {variant === 'special' && (
              <span className="inline-flex items-center gap-1 bg-gradient-to-l from-primary to-secondary text-white text-[10px] px-2.5 py-1 rounded-full shadow-sm">
                ✨ ویژه
              </span>
            )}
          </div>

          <Link
            to={viewAllLink}
            className="text-xs md:text-sm text-primary hover:text-primary/80 transition-colors font-medium"
          >
            مشاهده همه
          </Link>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => scroll('right')}
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full shadow-sm hover:bg-primary hover:text-white hover:border-primary transition-colors"
              aria-label="قبلی"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
            <Button
              onClick={() => scroll('left')}
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full shadow-sm hover:bg-primary hover:text-white hover:border-primary transition-colors"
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
          <div className="flex gap-4 min-w-max pb-4 px-2">
            {products.map(product => (
              <div key={product.id} className={cn('min-w-[250px] max-w-[250px] md:min-w-[270px] md:max-w-[270px]', compact && 'min-w-[170px] max-w-[170px] md:min-w-[190px] md:max-w-[190px]')}>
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
