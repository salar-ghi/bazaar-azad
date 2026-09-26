
import React from 'react';
import { Sparkles } from 'lucide-react';
import perfumeBanner from '@/assets/perfume-category-banner.jpg';

const PerfumeHeader: React.FC = () => {
  return (
    <section className="bg-background py-3 md:py-4" aria-labelledby="perfume-category-title">
      <div className="container mx-auto px-3 md:px-4">
        <div className="relative isolate h-32 overflow-hidden rounded-lg border border-border shadow-sm sm:h-40 lg:h-48">
          <img
            src={perfumeBanner}
            alt="بطری‌های عطر و ادکلن لوکس"
            width={1920}
            height={640}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-foreground/75 via-foreground/30 to-transparent" />
          <div className="relative flex h-full max-w-xl flex-col justify-center px-5 text-primary-foreground sm:px-8 md:px-10">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-primary-foreground/85">
              <Sparkles className="h-4 w-4" />
              <span>رایحه‌ای به‌اندازه شخصیت شما</span>
            </div>
            <h1 id="perfume-category-title" className="text-xl font-extrabold tracking-normal sm:text-2xl md:text-3xl">
              عطر و ادکلن
            </h1>
            <p className="mt-1.5 max-w-sm text-xs leading-6 text-primary-foreground/90 sm:text-sm">
              مجموعه‌ای از بهترین عطرهای برندهای معتبر جهان
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PerfumeHeader;
