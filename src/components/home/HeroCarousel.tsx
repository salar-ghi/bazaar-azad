import { useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DisplayBanner } from '@/lib/home-banners';
import BannerLink from './BannerLink';

interface HeroCarouselProps {
  items?: CarouselItem[];
}

const defaultCarouselItems: CarouselItem[] = [
  {
    id: 1,
    imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "تخفیف ویژه محصولات بهاری",
    description: "تا ۷۰٪ تخفیف محصولات بهار ۱۴۰۴",
    link: "/spring-sale",
  },
  {
    id: 2,
    imageUrl: "https://images.unsplash.com/photo-1581591524133-5a8f254affef?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "محصولات الکترونیکی جدید",
    description: "آخرین فناوری‌ها با بهترین قیمت",
    link: "/electronics",
  },
];

const HeroCarousel: React.FC<HeroCarouselProps> = ({ items }) => {
  const carouselItems = items && items.length > 0 ? items : defaultCarouselItems;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % carouselItems.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? carouselItems.length - 1 : prevIndex - 1
    );
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((previous) => (previous + 1) % items.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, items.length]);

  const current = items[currentIndex];
  if (!current) return null;

  return (
    <div
      role="region"
      aria-label="بنرهای فروشگاه"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); move(1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); move(-1); }
      }}
      className="w-full"
    >
      <BannerLink banner={current} eager />
      {items.length > 1 && (
        <div className="mt-2 flex h-8 items-center justify-center gap-2" dir="rtl">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(-1)} aria-label="بنر قبلی" title="بنر قبلی">
            <ChevronRight className="h-4 w-4" />
          </Button>
          {items.map((item, slideIndex) => (
            <Button
              key={item.id}
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              aria-label={`بنر ${slideIndex + 1}`}
              aria-current={slideIndex === currentIndex ? 'true' : undefined}
              onClick={() => setIndex(slideIndex)}
            >
              <span className={`h-2 w-2 rounded-full ${slideIndex === currentIndex ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
            </Button>
          ))}
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(1)} aria-label="بنر بعدی" title="بنر بعدی">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
