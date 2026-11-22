import { useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DisplayBanner } from '@/lib/home-banners';
import BannerLink from './BannerLink';

interface HeroCarouselProps {
  items?: DisplayBanner[];
}

export default function HeroCarousel({ items = [] }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const currentIndex = index % Math.max(items.length, 1);
  const move = (direction: number) => setIndex((previous) =>
    (previous + direction + items.length) % Math.max(items.length, 1));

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
