import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { safeBannerLink } from '@/lib/home-banners';

export interface CarouselItem {
  id: number | string;
  imageUrl: string;
  title: string;
  description?: string;
  link: string;
}

interface HeroCarouselProps {
  items?: CarouselItem[];
}

const defaultCarouselItems: CarouselItem[] = [
  {
    id: 1,
    imageUrl:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200&auto=format&fit=crop',
    title: 'محصولات دیجیتال و موبایل',
    link: '/category/electronics',
  },
  {
    id: 2,
    imageUrl:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=1200&auto=format&fit=crop',
    title: 'مجموعه عطر و ادکلن اصل',
    link: '/category/perfume',
  },
];

const HeroCarousel: React.FC<HeroCarouselProps> = ({ items }) => {
  const carouselItems = items && items.length > 0 ? items : defaultCarouselItems;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const count = carouselItems.length;
  const safeIndex = currentIndex < count ? currentIndex : 0;

  useEffect(() => {
    if (currentIndex >= count) {
      setCurrentIndex(0);
    }
  }, [count, currentIndex]);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % count);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? count - 1 : prevIndex - 1));
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  useEffect(() => {
    if (!isAutoPlaying || count <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % count);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, count]);

  return (
    <div
      dir="ltr"
      className="relative w-full overflow-hidden rounded-lg shadow-md bg-muted/40"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Slides — real <img> tags with LCP priority on the active slide and deferred loading on offscreen slides */}
      <div className="relative w-full aspect-[2/1] md:aspect-[4/1] min-h-[180px] max-h-[420px]">
        {carouselItems.map((item, index) => {
          const isActive = index === safeIndex;
          const isAdjacent =
            count > 1 &&
            (index === (safeIndex + 1) % count || index === (safeIndex - 1 + count) % count);
          const shouldLoadImage = isActive || isAdjacent;
          const safeHref = safeBannerLink(item.link) ?? '/';
          const isExternal = /^https?:\/\//i.test(safeHref);

          const slideImage = shouldLoadImage ? (
            <img
              src={item.imageUrl}
              alt={item.title || 'بنر فروشگاه'}
              loading={index === 0 || isActive ? 'eager' : 'lazy'}
              decoding={index === 0 ? 'sync' : 'async'}
              fetchPriority={index === 0 ? 'high' : 'low'}
              className="w-full h-full object-contain md:object-cover bg-muted/20"
            />
          ) : null;

          return (
            <div
              key={item.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-in-out ${
                isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {isExternal ? (
                <a
                  href={safeHref}
                  rel="noopener noreferrer"
                  aria-label={item.title || 'مشاهده بنر'}
                  className="block w-full h-full"
                >
                  {slideImage}
                </a>
              ) : (
                <Link
                  to={safeHref}
                  aria-label={item.title || 'مشاهده بنر'}
                  className="block w-full h-full"
                >
                  {slideImage}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      {count > 1 && (
        <div className="absolute bottom-3 right-6 z-20 hidden md:flex items-center gap-2">
          <Button
            type="button"
            onClick={prevSlide}
            variant="outline"
            size="icon"
            aria-label="بنر قبلی"
            className="bg-white/80 hover:bg-white rounded-full h-7 w-7 md:h-9 md:w-9 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <Button
            type="button"
            onClick={nextSlide}
            variant="outline"
            size="icon"
            aria-label="بنر بعدی"
            className="bg-white/80 hover:bg-white rounded-full h-7 w-7 md:h-9 md:w-9 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      )}

      {/* Indicators */}
      {count > 1 && (
        <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
          {carouselItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-colors ${
                index === safeIndex ? 'bg-white' : 'bg-white/50'
              }`}
              aria-label={`اسلاید ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroCarousel;
