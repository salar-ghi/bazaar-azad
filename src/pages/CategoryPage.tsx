
import React, { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { featuredProducts } from '@/data/mock-data';
import ProductCard from '@/components/product/ProductCard';
import BannerSection from '@/components/home/BannerSection';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { buildItemListJsonLd, buildListingKeywords } from '@/lib/product-seo';
import { categorySeo } from '@/lib/seo-config';

const CategoryPage = () => {
  const { category } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  
  const products = featuredProducts
    .filter(p => p.category.toLowerCase() === category?.toLowerCase())
    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Map category to Persian name
  const categoryNameMap = {
    'electronics': 'کالای دیجیتال',
    //'fashion': 'مد و پوشاک',
    //'home': 'خانه و آشپزخانه',
    'beauty': 'آرایشی و بهداشتی',
    'sports': 'ورزشی',
    'toys': 'اسباب‌بازی',
    'books': 'کتاب و لوازم التحریر',
    //'grocery': 'سوپرمارکت',
  };
  
  const categoryName = categoryNameMap[category as keyof typeof categoryNameMap] || category;

  // Custom banner based on category
  const getBannerBackground = () => {
    switch(category) {
      case 'electronics': return 'bg-gradient-to-r from-blue-500/90 to-purple-500/90';
      //case 'fashion': return 'bg-gradient-to-r from-pink-500/90 to-red-500/90';
      //case 'home': return 'bg-gradient-to-r from-green-500/90 to-teal-500/90';
      case 'beauty': return 'bg-gradient-to-r from-purple-500/90 to-pink-500/90';
      case 'sports': return 'bg-gradient-to-r from-blue-500/90 to-cyan-500/90';
      case 'toys': return 'bg-gradient-to-r from-yellow-500/90 to-orange-500/90';
      case 'books': return 'bg-gradient-to-r from-gray-700/90 to-gray-900/90';
      //case 'grocery': return 'bg-gradient-to-r from-green-600/90 to-yellow-500/90';
      default: return 'bg-gradient-to-r from-primary/90 to-secondary/90';
    }
  };

  const preset = category ? categorySeo[category.toLowerCase()] : undefined;
  const seoTitle =
    preset?.title ?? `${categoryName} | خرید آنلاین با ضمانت اصالت`;
  const seoDescription =
    preset?.description ??
    `خرید آنلاین ${products.length}+ محصول ${categoryName} با بهترین قیمت، ضمانت اصالت و ارسال سریع از فروشگاه BazarAzad.`;
  const seoKeywords = buildListingKeywords(products, [
    String(categoryName),
    'خرید آنلاین',
    'فروشگاه اینترنتی',
    `خرید ${categoryName}`,
    ...(preset?.keywords ?? []),
  ]);
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title={seoTitle}
        description={seoDescription}
        path={`/category/${category}`}
        keywords={seoKeywords}
        jsonLd={buildItemListJsonLd(String(categoryName), products)}
      />
      <Navbar />
      
      
      <main className="flex-grow">
        {/* Category Header Banner */}
        <div className={`${getBannerBackground()} py-12 md:py-20 px-4 mb-6 text-white`}>
          <div className="container mx-auto">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-5xl font-bold mb-6">
                {categoryName}
              </h1>
              <p className="text-lg md:text-xl opacity-90 mb-8">
                بهترین محصولات {categoryName} با قیمت‌های استثنایی
              </p>
              <div className="relative flex max-w-md mx-auto">
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`جستجو در ${categoryName}...`}
                  className="pl-10 pr-4 py-6 bg-white/90 backdrop-blur-sm border-0 rounded-lg shadow-lg"
                />
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Featured Category Banner */}
        <div className="container mx-auto px-4 mb-8">
          <div className="rounded-xl overflow-hidden shadow-lg">
            <div className="h-48 md:h-64 relative">
              <img 
                src={`https://source.unsplash.com/random/1200x400/?${category}`} 
                alt={`${categoryName} Banner`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center">
                <div className="container mx-auto px-6">
                  <h2 className="text-white text-2xl md:text-4xl font-bold mb-2">
                    تخفیف‌های ویژه {categoryName}
                  </h2>
                  <p className="text-white/90 mb-4">تا ۳۰٪ تخفیف برای خرید اول شما</p>
                  <Button className="bg-white text-primary hover:bg-white/90">
                    مشاهده تخفیف‌ها
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Banners */}
        <div className="container mx-auto px-4 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl overflow-hidden shadow-md h-40 relative">
              <img 
                src={`https://source.unsplash.com/random/600x200/?${category},new`} 
                alt="New Products"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center">
                <div className="p-6">
                  <h3 className="text-white text-xl font-bold mb-2">
                    محصولات جدید
                  </h3>
                  <Button variant="outline" className="bg-white/10 text-white border-white/60 hover:bg-white/20">
                    مشاهده
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="rounded-xl overflow-hidden shadow-md h-40 relative">
              <img 
                src={`https://source.unsplash.com/random/600x200/?${category},sale`} 
                alt="Special Offers"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center">
                <div className="p-6">
                  <h3 className="text-white text-xl font-bold mb-2">
                    پیشنهادهای شگفت‌انگیز
                  </h3>
                  <Button variant="outline" className="bg-white/10 text-white border-white/60 hover:bg-white/20">
                    مشاهده
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Card */}
        <div className="container mx-auto px-4 mb-6">
          <Card className="p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-gray-500" />
                <span className="font-medium">فیلتر محصولات</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="gap-2">
                  <Filter className="h-4 w-4" />
                  جدیدترین
                </Button>
                <Button variant="outline" size="sm">پرفروش‌ترین</Button>
                <Button variant="outline" size="sm">ارزان‌ترین</Button>
                <Button variant="outline" size="sm">گران‌ترین</Button>
                <Button variant="outline" size="sm">فقط کالاهای موجود</Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Products Grid */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6">همه محصولات {categoryName}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.length > 0 ? (
                products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))
              ) : (
                <div className="col-span-full text-center py-16">
                  <h3 className="text-xl font-medium text-gray-600 mb-2">محصولی یافت نشد</h3>
                  <p className="text-gray-500">لطفا معیارهای جستجو را تغییر دهید</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;
