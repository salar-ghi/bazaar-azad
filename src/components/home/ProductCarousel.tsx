import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import { filterOutMockProducts } from '@/lib/mock-guard';
import type { Product } from '@/types/product';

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
  const safeProducts = filterOutMockProducts(products);

  if (safeProducts.length === 0) return null;

  // In RTL, scrolling "next" (visually left) means a NEGATIVE scrollLeft delta.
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
      style={{ contentVisibility: 'auto', containIntrinsicSize: '420px' }}
      className={cn(
        'relative py-5 md:py-8',
        variant === 'special' &&
          'mx-0 md:mx-4 rounded-none md:rounded-3xl bg-gradient-to-l from-primary/[0.06] via-slate-50 to-secondary/[0.05] border-y md:border border-primary/15',
      )}
    >
      <div className="container mx-auto px-3 sm:px-4">
        {/* Clean Enterprise Header */}
        {(title || viewAllLink) && (
          <div className="mb-4 md:mb-6 flex items-center justify-between gap-3" dir="rtl">
            <div className="flex items-center gap-2.5 min-w-0">
              {title && (
                <>
                  <span
                    className={cn(
                      'inline-block h-5 md:h-6 w-1 rounded-full shrink-0',
                      variant === 'special'
                        ? 'bg-gradient-to-b from-primary to-secondary'
                        : 'bg-primary',
                    )}
                  />
                  <h2 className="truncate text-[15px] sm:text-lg md:text-xl font-bold tracking-tight text-slate-900">
                    {title}
                  </h2>
                  {variant === 'special' && (
                    <span className="inline-flex shrink-0 items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-primary">
                      منتخب ویژه
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {viewAllLink && (
                <Link
                  to={viewAllLink}
                  className="inline-flex items-center gap-0.5 text-xs sm:text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  <span>مشاهده همه</span>
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              )}

              <div className="hidden md:flex items-center gap-1.5">
                <Button
                  type="button"
                  onClick={() => scroll('right')}
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full border-slate-200 bg-white text-slate-700 shadow-sm hover:border-primary/40 hover:bg-primary hover:text-white transition-colors"
                  aria-label="قبلی"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  onClick={() => scroll('left')}
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full border-slate-200 bg-white text-slate-700 shadow-sm hover:border-primary/40 hover:bg-primary hover:text-white transition-colors"
                  aria-label="بعدی"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Smooth Snap Carousel Row — ~2.1 cards visible on mobile, 4-5 on desktop */}
        <div
          ref={scrollContainerRef}
          dir="rtl"
          className="-mx-3 sm:-mx-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-px-3 sm:scroll-px-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div className="flex gap-3 sm:gap-4 min-w-max px-3 sm:px-4 pb-3 pt-1">
            {safeProducts.map((product, index) => (
              <div
                key={product.id}
                className={cn(
                  'snap-start shrink-0',
                  compact
                    ? 'w-[154px] sm:w-[176px] md:w-[192px]'
                    : 'w-[178px] sm:w-[214px] md:w-[238px] lg:w-[252px]',
                )}
              >
                <ProductCard
                  product={product}
                  variant={variant}
                  fetchPriority={index > 0 ? 'low' : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCarousel;
