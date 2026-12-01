import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { safeBannerLink } from '@/lib/home-banners';
import { trackActivity, useImpression } from '@/lib/activity';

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
  const touchStartX = useRef<number | null>(null);

  const count = carouselItems.length;
  const safeIndex = currentIndex < count ? currentIndex : 0;
  const activeItem = carouselItems[safeIndex];

  const carouselRef = useImpression<HTMLDivElement>(
    () => {
      if (!activeItem) return;
      trackActivity({
        eventType: 'banner_impression',
        entityType: 'banner',
        entityId: activeItem.id,
        priority: 'low',
        dedupeKey: `imp:banner:hero:${activeItem.id}`,
        dedupeScope: 'session',
        metadata: {
          slot: 'hero',
          title: activeItem.title,
          link: safeBannerLink(activeItem.link) ?? '/',
          position: safeIndex,
        },
      });
    },
    { enabled: Boolean(activeItem), key: activeItem?.id },
  );

  const handleBannerClick = (item: CarouselItem, index: number, safeHref: string) => {
    trackActivity({
      eventType: 'banner_click',
      entityType: 'banner',
      entityId: item.id,
      metadata: {
        slot: 'hero',
        title: item.title,
        link: safeHref,
        position: index,
      },
    });
  };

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

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsAutoPlaying(false);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null && count > 1) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      if (Math.abs(delta) > 40) {
        if (delta < 0) nextSlide();
        else prevSlide();
      }
    }
    touchStartX.current = null;
    setIsAutoPlaying(true);
  };

  return (
    <div
      ref={carouselRef}
      dir="ltr"
      className="relative w-full overflow-hidden rounded-2xl shadow-sm md:shadow-md bg-slate-100"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Full-bleed 400x260 (20:13) on mobile with zero side whitespace, 4:1 wide hero on desktop */}
      <div className="relative w-full aspect-[20/13] md:aspect-[4/1] md:max-h-[420px]">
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
              className="block w-full h-full object-cover object-center"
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
                  onClick={() => handleBannerClick(item, index, safeHref)}
                  className="block w-full h-full"
                >
                  {slideImage}
                </a>
              ) : (
                <Link
                  to={safeHref}
                  aria-label={item.title || 'مشاهده بنر'}
                  onClick={() => handleBannerClick(item, index, safeHref)}
                  className="block w-full h-full"
                >
                  {slideImage}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Controls */}
      {count > 1 && (
        <div className="absolute bottom-3.5 right-5 z-20 hidden md:flex items-center gap-2">
          <Button
            type="button"
            onClick={prevSlide}
            variant="outline"
            size="icon"
            aria-label="بنر قبلی"
            className="bg-white/85 hover:bg-white border-white/60 shadow-sm backdrop-blur-sm rounded-full h-9 w-9 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 text-slate-800" />
          </Button>

          <Button
            type="button"
            onClick={nextSlide}
            variant="outline"
            size="icon"
            aria-label="بنر بعدی"
            className="bg-white/85 hover:bg-white border-white/60 shadow-sm backdrop-blur-sm rounded-full h-9 w-9 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 text-slate-800" />
          </Button>
        </div>
      )}

      {/* Minimalist Pill Indicators */}
      {count > 1 && (
        <div className="absolute bottom-2.5 md:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-sm">
          {carouselItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === safeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/80'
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
