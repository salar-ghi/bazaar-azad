import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroCarousel from '@/components/home/HeroCarousel';
import CategorySection from '@/components/home/CategorySection';
import BannerSection from '@/components/home/BannerSection';
import ProductCarousel from '@/components/home/ProductCarousel';
import LazySection from '@/components/common/LazySection';
import SEO from '@/components/seo/SEO';
import { buildItemListJsonLd } from '@/lib/product-seo';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { useBannerDevice, useHomeData } from '@/hooks/useHomeData';
import { selectHomeBanners } from '@/lib/home-banners';
import { toImageSrc } from '@/lib/base64';
import { mapApiProduct } from '@/lib/category-mappers';

const CarouselSkeleton = () => (
  <div className="container mx-auto px-3 sm:px-4 py-6 space-y-5">
    <Skeleton className="h-7 w-40 rounded-lg" />
    <div className="flex gap-3 sm:gap-4 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-[290px] sm:h-[340px] w-[178px] sm:w-[238px] shrink-0 rounded-2xl" />
      ))}
    </div>
  </div>
);

const Index = () => {
  const device = useBannerDevice();
  const { data, isLoading, isError } = useHomeData(device);

  // Device-aware hero banners (768px breakpoint, safe links, paired desktop/mobile artwork).
  const heroItems = useMemo(() => {
    if (!data?.heroBanners?.length) return undefined;
    const selected = selectHomeBanners(data.heroBanners, device);
    return selected.length ? selected : undefined;
  }, [data, device]);

  // Categories
  const categoryItems = useMemo(() => {
    if (!data?.categories?.length) return undefined;
    return data.categories.map((c) => ({
      id: c.id,
      name: c.name,
      link: c.link ?? '/',
      imageUrl: toImageSrc(c.imageBase64 ?? c.imageUrl, c.mimeType ?? 'image/png'),
      color: c.color,
    }));
  }, [data]);

  // Device-aware promo banners
  const bannerItems = useMemo(() => {
    if (!data?.promoBanners?.length) return undefined;
    const selected = selectHomeBanners(data.promoBanners, device);
    return selected.length ? selected : undefined;
  }, [data, device]);

  // Product carousels
  const carousels = useMemo(() => {
    if (!data?.productCarousels?.length) return undefined;
    return data.productCarousels.map((c) => ({
      id: c.id,
      title: c.title,
      viewAllLink: c.viewAllLink,
      variant: c.variant ?? 'default',
      products: c.products.map(mapApiProduct),
    }));
  }, [data]);

  // Dynamic SEO — aggregate all shown products into ItemList schema + keyword mix.
  const seoProducts = useMemo(() => {
    const list = carousels?.length
      ? carousels.flatMap((c) => c.products)
      : [];
    return list.slice(0, 30);
  }, [carousels]);

  const dynamicKeywords = useMemo(() => {
    const base = ['فروشگاه اینترنتی', 'خرید آنلاین', 'کالای دیجیتال', 'عطر و ادکلن', 'مراقبت پوست', 'bazarAzad'];
    const names = seoProducts.slice(0, 12).map((p) => p.name).filter(Boolean);
    return Array.from(new Set([...base, ...names]));
  }, [seoProducts]);

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="bazarAzad | خرید آنلاین"
        description="خرید آنلاین موبایل، لپ‌تاپ، کالای دیجیتال، عطر و ادکلن، لوازم آرایشی و مراقبت پوست در bazarAzad؛ مشاهده قیمت، مشخصات و مقایسه محصولات."
        path="/"
        keywords={dynamicKeywords}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'bazarAzad',
            alternateName: 'بازار آزاد',
            url: 'https://bazarazad.shop/',
            inLanguage: 'fa-IR',
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: 'https://bazarazad.shop/category/all?q={search_term_string}',
              },
              'query-input': 'required name=search_term_string',
            },
          },
          buildItemListJsonLd('محصولات منتخب بازار آزاد', seoProducts),
        ]}
      />

      <Navbar />

      <main className="flex-grow">
        {/* API status banner */}
        {isError && (
          <div className="container mx-auto px-4 mt-4">
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                ارتباط با سرور بک‌اند برقرار نشد یا داده‌ای در سرور ثبت نشده است. سیستم در وضعیت انتظار برای دریافت اطلاعات از سمت مدیریت قرار دارد.
              </span>
            </div>
          </div>
        )}

        {/* Hero Carousel — 20px side spacing on mobile, framed container on desktop */}
        <section className="mb-6 md:mb-8 mt-3">
          <div className="w-full px-[20px] md:container md:mx-auto md:px-4">
            {isLoading && !data ? (
              <Skeleton className="aspect-[20/13] sm:aspect-[2/1] md:aspect-[4/1] md:max-h-[420px] w-full rounded-2xl" />
            ) : (
              <HeroCarousel items={heroItems} />
            )}
          </div>
        </section>

        {/* Categories */}
        {isLoading && !data ? (
          <div className="container mx-auto px-4">
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        ) : (
          <CategorySection items={categoryItems} />
        )}

        {/* Promo Banners — deferred until near viewport */}
        {isLoading && !data ? (
          <div className="container mx-auto px-4 mt-6">
            <Skeleton className="h-[200px] w-full rounded-lg" />
          </div>
        ) : (
          <LazySection minHeight={240} rootMargin="250px 0px" className="cv-auto">
            <BannerSection items={bannerItems} />
          </LazySection>
        )}

        {/* Product Carousels — first carousel renders immediately; subsequent carousels lazy-mount on scroll */}
        {isLoading && !data ? (
          <div className="min-h-[840px]">
            <CarouselSkeleton />
            <CarouselSkeleton />
          </div>
        ) : carousels && carousels.length > 0 ? (
          carousels.map((c, index) => (
            <LazySection
              key={c.id}
              eager={index === 0}
              minHeight={420}
              rootMargin="360px 0px"
              className={index > 0 ? 'cv-auto' : undefined}
              fallback={<CarouselSkeleton />}
            >
              <section className={index > 0 ? 'py-6 cv-auto' : 'py-6'}>
                <ProductCarousel
                  title={c.title}
                  viewAllLink={c.viewAllLink}
                  products={c.products}
                  variant={c.variant}
                />
              </section>
            </LazySection>
          ))
        ) : (
          <div className="container mx-auto px-4 my-10">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
              <p className="text-sm sm:text-base font-bold text-slate-800 mb-2">
                در حال حاضر محصولی در این بخش ثبت نشده است
              </p>
              <p className="text-xs sm:text-sm text-slate-500 mb-5">
                می‌توانید تمامی کالاهای موجود در فروشگاه را مشاهده و بررسی کنید.
              </p>
              <Link
                to="/category/all"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-primary/90 transition-colors"
              >
                مشاهده همه محصولات
              </Link>
            </div>
          </div>
        )}

        {/* Newsletter — below the fold */}
        <LazySection minHeight={220} rootMargin="200px 0px" className="cv-auto">
          <section className="py-12 bg-gray-50 cv-auto">
            <div className="container mx-auto px-4">
              <div className="max-w-xl mx-auto text-center">
                <h2 className="text-2xl font-bold mb-4">عضویت در خبرنامه</h2>
                <p className="text-gray-600 mb-6">
                  برای اطلاع از جدیدترین محصولات و تخفیف‌های ویژه در خبرنامه ما عضو شوید.
                </p>
                <div className="flex gap-2">
                  <Input type="email" placeholder="آدرس ایمیل شما" className="bg-white" />
                  <Button className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-md transition-colors">
                    عضویت
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </LazySection>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
