
import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroCarousel from '@/components/home/HeroCarousel';
import CategorySection from '@/components/home/CategorySection';
import BannerSection from '@/components/home/BannerSection';
import ProductCarousel from '@/components/home/ProductCarousel';
import { featuredProducts, discountedProducts, homeProducts, newArrivals } from '@/data/mock-data';
import { Input } from '@/components/ui/input';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Carousel */}
        <section className="mb-8">
          <div className="container mx-auto px-4">
            <HeroCarousel />
          </div>
        </section>
        
        {/* Categories */}
        <CategorySection />
        
        {/* Promo Banners */}
        <BannerSection />
        
        {/* Special Offers */}
        <section className="py-8">
          <ProductCarousel 
            title="پیشنهادات ویژه" 
            viewAllLink="/offers" 
            products={discountedProducts}
            variant="special" 
          />
        </section>
        
        {/* Latest Products */}
        <section className="py-8">
          <ProductCarousel 
            title="جدیدترین محصولات" 
            viewAllLink="/new-arrivals" 
            products={newArrivals} 
          />
        </section>
        
        {/* Featured Electronics */}
        <section className="py-8">
          <ProductCarousel 
            title="محصولات الکترونیکی" 
            viewAllLink="/category/electronics" 
            products={featuredProducts} 
          />
        </section>
        
        {/* Home Products */}
        <section className="py-8">
          <ProductCarousel 
            title="خانه و آشپزخانه" 
            viewAllLink="/category/home" 
            products={homeProducts} 
          />
        </section>
        
        {/* Newsletter */}
        <section className="py-12 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-xl mx-auto text-center">
              <h2 className="text-2xl font-bold mb-4">عضویت در خبرنامه</h2>
              <p className="text-gray-600 mb-6">برای اطلاع از جدیدترین محصولات و تخفیف‌های ویژه در خبرنامه ما عضو شوید.</p>
              <div className="flex gap-2">
                <Input type="email" placeholder="آدرس ایمیل شما" className="bg-white" />
                <button className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-md transition-colors">
                  عضویت
                </button>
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
