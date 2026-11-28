import React, { useState, useMemo } from 'react';
import { Search, Smartphone, Cpu, Battery, Camera, HardDrive } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import ElectronicsCategories from '@/components/electronics/ElectronicsCategories';
import ElectronicsProductGrid from '@/components/electronics/ElectronicsProductGrid';
import { electronicsProducts, mobileCategories } from '@/data/electronics-data';
import { Input } from '@/components/ui/input';
import { useSubCategoryProducts } from '@/hooks/useCategoryProducts';

const MobilePage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const { data: apiProducts, isLoading } = useSubCategoryProducts('electronics', 'mobile');

  const mobileProducts = useMemo(() => {
    if (isLoading) return [];
    if (apiProducts && apiProducts.length) return apiProducts;
    return electronicsProducts.filter(product => product.category === 'mobile');
  }, [apiProducts, isLoading]);

  const filteredProducts = useMemo(() => {
    let filtered = mobileProducts;

    if (activeCategory !== 'all') {
      filtered = filtered.filter(product =>
        product.brand?.toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brand?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    switch (sortBy) {
      case 'price-low':
        filtered = [...filtered].sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case 'price-high':
        filtered = [...filtered].sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case 'rating':
        filtered = [...filtered].sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        filtered = [...filtered].sort((a, b) => (b.discount || 0) - (a.discount || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [mobileProducts, activeCategory, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <SEO title={categorySeo['mobile'].title} description={categorySeo['mobile'].description} path={categorySeo['mobile'].path} keywords={categorySeo['mobile'].keywords} />
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 rounded-3xl">
          {/* Animated Background */}
          <div className="absolute inset-0">
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-[100px] animate-pulse" />
            <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-indigo-500/30 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative container mx-auto px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-full border border-white/20">
                  <Smartphone className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-slate-200 font-medium">گوشی‌های هوشمند</span>
                </div>

                <h1 className="text-5xl md:text-6xl font-black text-white leading-tight">
                  موبایل
                  <span className="block text-transparent bg-clip-text bg-gradient-to-l from-purple-400 via-pink-400 to-red-400">
                    هوشمند
                  </span>
                </h1>

                <p className="text-lg text-slate-300 leading-relaxed max-w-md">
                  جدیدترین گوشی‌های آیفون، سامسونگ، شیائومی و سایر برندها با گارانتی اصل
                </p>

                {/* Feature Cards */}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <Cpu className="w-8 h-8 text-purple-400" />
                    <div>
                      <div className="text-sm font-bold text-white">پردازنده قوی</div>
                      <div className="text-xs text-slate-400">جدیدترین چیپست‌ها</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <Camera className="w-8 h-8 text-pink-400" />
                    <div>
                      <div className="text-sm font-bold text-white">دوربین حرفه‌ای</div>
                      <div className="text-xs text-slate-400">تا ۲۰۰ مگاپیکسل</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <Battery className="w-8 h-8 text-green-400" />
                    <div>
                      <div className="text-sm font-bold text-white">باتری قدرتمند</div>
                      <div className="text-xs text-slate-400">شارژ سریع ۱۲۰ وات</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <HardDrive className="w-8 h-8 text-blue-400" />
                    <div>
                      <div className="text-sm font-bold text-white">حافظه بالا</div>
                      <div className="text-xs text-slate-400">تا ۱ ترابایت</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual */}
              <div className="relative hidden lg:block">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl" />
                <img
                  src="https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600"
                  alt="Smartphones"
                  className="relative rounded-3xl shadow-2xl rotate-6 hover:rotate-0 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between p-6 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="relative flex-1 max-w-xl w-full">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="جستجوی گوشی، برند یا مدل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-12 pl-4 py-3 bg-slate-50 dark:bg-slate-800 border-0 rounded-xl text-sm focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <div className="flex items-center gap-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 border-0 focus:ring-2 focus:ring-purple-500/20 cursor-pointer"
            >
              <option value="newest">جدیدترین</option>
              <option value="price-low">ارزان‌ترین</option>
              <option value="price-high">گران‌ترین</option>
              <option value="rating">بیشترین امتیاز</option>
              <option value="discount">بیشترین تخفیف</option>
            </select>

            <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {filteredProducts.length} گوشی
              </span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <ElectronicsCategories
          categories={mobileCategories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="p-4 border rounded-3xl bg-white dark:bg-slate-900 space-y-3">
                <div className="aspect-square bg-slate-200 dark:bg-slate-800 animate-pulse rounded-2xl" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 animate-pulse rounded w-3/4" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 animate-pulse rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <ElectronicsProductGrid products={filteredProducts} />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MobilePage;
