import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ShoppingBasket } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroCarousel from '@/components/home/HeroCarousel';
import CategorySection from '@/components/home/CategorySection';
import BannerSection from '@/components/home/BannerSection';
import ProductCarousel from '@/components/home/ProductCarousel';
import SEO from '@/components/seo/SEO';
import { buildItemListJsonLd } from '@/lib/product-seo';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import {
  featuredProducts,
  discountedProducts,
  homeProducts,
  newArrivals,
} from '@/data/mock-data';
import { useHomeData } from '@/hooks/useHomeData';
import { toImageSrc } from '@/lib/base64';
import type { ApiProduct } from '@/lib/api';

/**
 * Map an API product (image possibly base64) to the shape ProductCarousel
 * expects, normalizing the image to a usable src.
 */
const mapApiProduct = (p: ApiProduct) => ({
  id: p.id,
  name: p.name,
  price: p.price,
  discountPrice: p.discountPrice,
  discountPercentage: p.discountPercentage,
  image: toImageSrc(p.imageBase64 ?? p.imageUrl, p.mimeType ?? 'image/png'),
  rating: p.rating,
  category: p.category,
  isFavorite: p.isFavorite,
  isNew: p.isNew,
});

const Index = () => {
  const { data, isLoading, isError } = useHomeData();

  // Hero banners — convert base64 images to data URIs.
  const heroItems = useMemo(() => {
    if (!data?.heroBanners?.length) return undefined;
    return data.heroBanners.map((b, idx) => ({
      id: typeof b.id === 'number' ? b.id : idx + 1,
      title: b.title,
      description: b.description,
      link: b.link ?? '/',
      imageUrl: toImageSrc(b.imageBase64 ?? b.imageUrl, b.mimeType ?? 'image/jpeg'),
    }));
  }, [data]);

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

  // Promo banners
  const bannerItems = useMemo(() => {
    if (!data?.promoBanners?.length) return undefined;
    return data.promoBanners.map((b) => ({
      id: b.id,
      title: b.title,
      description: b.description,
      link: b.link ?? '/',
      imageUrl: toImageSrc(b.imageBase64 ?? b.imageUrl, b.mimeType ?? 'image/jpeg'),
      position: b.position,
      backgroundColor: b.backgroundColor,
    }));
  }, [data]);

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
      : [...discountedProducts, ...newArrivals, ...featuredProducts, ...homeProducts];
    return list.slice(0, 30);
  }, [carousels]);

  const dynamicKeywords = useMemo(() => {
    const base = ['فروشگاه اینترنتی', 'خرید آنلاین', 'تخفیف', 'ShopHub'];
    const names = seoProducts.slice(0, 12).map((p) => p.name).filter(Boolean);
    return Array.from(new Set([...base, ...names]));
  }, [seoProducts]);

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="ShopHub | فروشگاه آنلاین کالای دیجیتال، مد، خانه و سوپرمارکت"
        description="ShopHub فروشگاه آنلاین با هزاران محصول اصل؛ موبایل، لپ‌تاپ، لوازم دیجیتال، آرایشی، ورزشی، کتاب و سوپرمارکت با تحویل سریع، تخفیف ویژه و ضمانت اصالت کالا."
        path="/"
        keywords={dynamicKeywords}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'ShopHub',
            url: 'https://bazaar-azad.lovable.app/',
            inLanguage: 'fa-IR',
          },
          buildItemListJsonLd('محصولات منتخب ShopHub', seoProducts),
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
                ارتباط با سرور بک‌اند برقرار نشد. در حال نمایش داده‌های پیش‌فرض. مطمئن شوید
                <code className="mx-1 rounded bg-amber-100 px-1">https://localhost:5000</code>
                در دسترس و گواهی آن در مرورگر تأیید شده باشد.
              </span>
            </div>
          </div>
        )}

        {/* Hero Carousel */}
        <section className="mb-8">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <Skeleton className="h-[300px] md:h-[400px] lg:h-[500px] w-full rounded-lg" />
            ) : (
              <HeroCarousel items={heroItems} />
            )}
          </div>
        </section>

        {/* Supermarket CTA */}
        <section className="mb-8">
          <div className="container mx-auto px-4">
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-6 md:p-10 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-right space-y-3 md:w-2/3">
                <h2 className="text-2xl md:text-3xl font-bold text-emerald-800">
                  فروشگاه آنلاین سوپرمارکت
                </h2>
                <p className="text-emerald-700">
                  انواع کالاهای اساسی، خواربار، لبنیات، محصولات پروتئینی و... با تحویل سریع
                </p>
              </div>
              <div className="md:w-1/3 flex justify-center">
                <Link to="/supermarket">
                  <Button
                    size="lg"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-6 rounded-xl"
                  >
                    <ShoppingBasket className="ml-2 h-6 w-6" />
                    ورود به سوپرمارکت
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        {isLoading ? (
          <div className="container mx-auto px-4">
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        ) : (
          <CategorySection items={categoryItems} />
        )}

        {/* Promo Banners */}
        {isLoading ? (
          <div className="container mx-auto px-4 mt-6">
            <Skeleton className="h-[200px] w-full rounded-lg" />
          </div>
        ) : (
          <BannerSection items={bannerItems} />
        )}

        {/* Product Carousels — from API, with sensible fallbacks */}
        {isLoading ? (
          <div className="container mx-auto px-4 my-10 space-y-6">
            <Skeleton className="h-8 w-48" />
            <div className="flex gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[400px] w-[300px] rounded-lg" />
              ))}
            </div>
          </div>
        ) : carousels && carousels.length > 0 ? (
          carousels.map((c) => (
            <section key={c.id} className="py-8">
              <ProductCarousel
                title={c.title}
                viewAllLink={c.viewAllLink}
                products={c.products}
                variant={c.variant}
              />
            </section>
          ))
        ) : (
          <>
            <section className="py-8">
              <ProductCarousel
                title="پیشنهادات ویژه"
                viewAllLink="/offers"
                products={discountedProducts}
                variant="special"
              />
            </section>
            <section className="py-8">
              <ProductCarousel
                title="جدیدترین محصولات"
                viewAllLink="/new-arrivals"
                products={newArrivals}
              />
            </section>
            <section className="py-8">
              <ProductCarousel
                title="محصولات الکترونیکی"
                viewAllLink="/category/electronics"
                products={featuredProducts}
              />
            </section>
            <section className="py-8">
              <ProductCarousel
                title="خانه و آشپزخانه"
                viewAllLink="/category/home"
                products={homeProducts}
              />
            </section>
          </>
        )}

        {/* Newsletter */}
        <section className="py-12 bg-gray-50">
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
      </main>

      <Footer />
    </div>
  );
};

export default Index;
