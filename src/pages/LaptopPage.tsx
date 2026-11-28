import React, { useState, useMemo } from 'react';
import { Search, Laptop, Cpu, HardDrive, Monitor, Zap, Gamepad2, Briefcase } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import ElectronicsCategories from '@/components/electronics/ElectronicsCategories';
import ElectronicsProductGrid from '@/components/electronics/ElectronicsProductGrid';
import { electronicsProducts, laptopCategories } from '@/data/electronics-data';
import { useSubCategoryProducts } from '@/hooks/useCategoryProducts';
import { Input } from '@/components/ui/input';

const LaptopPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const { data: apiProducts, isLoading } = useSubCategoryProducts('electronics', 'laptop');

  const laptopProducts = useMemo(() => {
    if (isLoading) return [];
    if (apiProducts && apiProducts.length) return apiProducts;
    return electronicsProducts.filter(product => product.category === 'laptop');
  }, [apiProducts, isLoading]);

  const filteredProducts = useMemo(() => {
    let filtered = laptopProducts;

    if (activeCategory !== 'all') {
      const categoryKeywords: Record<string, string[]> = {
        gaming: ['ROG', 'Gaming', 'گیمینگ'],
        ultrabook: ['Carbon', 'XPS', 'Spectre'],
        workstation: ['Pro', 'Workstation'],
        business: ['ThinkPad', 'Business', 'تجاری'],
        macbook: ['MacBook', 'مک‌بوک'],
      };

      const keywords = categoryKeywords[activeCategory] || [];
      if (keywords.length > 0) {
        filtered = filtered.filter(product =>
          keywords.some(keyword =>
            product.name.toLowerCase().includes(keyword.toLowerCase()) ||
            product.badge?.toLowerCase().includes(keyword.toLowerCase())
          )
        );
      }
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
  }, [laptopProducts, activeCategory, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <SEO title={categorySeo['laptop'].title} description={categorySeo['laptop'].description} path={categorySeo['laptop'].path} keywords={categorySeo['laptop'].keywords} />
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900 rounded-3xl">
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
              backgroundSize: '40px 40px'
            }} />
          </div>

          {/* Glowing Elements */}
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-500/10 to-transparent" />
          <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-gradient-to-t from-cyan-500/10 to-transparent" />

          <div className="relative container mx-auto px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-xl rounded-full border border-white/10">
                  <Laptop className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm text-slate-300 font-medium">لپ‌تاپ و نوت‌بوک</span>
                </div>

                <h1 className="text-5xl md:text-6xl font-black text-white leading-tight">
                  لپ‌تاپ
                  <span className="block text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 via-blue-400 to-indigo-400">
                    حرفه‌ای
                  </span>
                </h1>

                <p className="text-lg text-slate-400 leading-relaxed max-w-md">
                  انتخاب بهترین لپ‌تاپ برای کار، گیمینگ یا استفاده روزمره با مشاوره تخصصی
                </p>

                {/* Use Cases */}
                <div className="grid grid-cols-3 gap-4 pt-4">
                  <div className="group p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-cyan-500/30 hover:bg-white/10 transition-all duration-300 cursor-pointer text-center">
                    <Gamepad2 className="w-8 h-8 text-cyan-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-sm font-bold text-white">گیمینگ</div>
                    <div className="text-xs text-slate-500">RTX 4080+</div>
                  </div>
                  <div className="group p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-blue-500/30 hover:bg-white/10 transition-all duration-300 cursor-pointer text-center">
                    <Briefcase className="w-8 h-8 text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-sm font-bold text-white">تجاری</div>
                    <div className="text-xs text-slate-500">ThinkPad</div>
                  </div>
                  <div className="group p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-indigo-500/30 hover:bg-white/10 transition-all duration-300 cursor-pointer text-center">
                    <Monitor className="w-8 h-8 text-indigo-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-sm font-bold text-white">خلاقیت</div>
                    <div className="text-xs text-slate-500">MacBook Pro</div>
                  </div>
                </div>

                {/* Specs Highlight */}
                <div className="flex flex-wrap gap-3 pt-4">
                  <span className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-sm font-medium">
                    Core i9 / M3 Max
                  </span>
                  <span className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                    تا 64GB RAM
                  </span>
                  <span className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-sm font-medium">
                    4K OLED
                  </span>
                </div>
              </div>

              {/* Visual */}
              <div className="relative hidden lg:block">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl" />
                <img
                  src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600"
                  alt="Laptops"
                  className="relative rounded-3xl shadow-2xl -rotate-6 hover:rotate-0 transition-transform duration-500"
                />
                {/* Floating Badge */}
                <div className="absolute -bottom-4 -right-4 px-6 py-3 bg-gradient-to-l from-cyan-500 to-blue-500 rounded-2xl shadow-xl shadow-cyan-500/30 rotate-3 hover:rotate-0 transition-transform">
                  <span className="text-white font-bold">۳ سال گارانتی</span>
                </div>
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
              placeholder="جستجوی لپ‌تاپ، برند یا مدل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-12 pl-4 py-3 bg-slate-50 dark:bg-slate-800 border-0 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <div className="flex items-center gap-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 border-0 focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
            >
              <option value="newest">جدیدترین</option>
              <option value="price-low">ارزان‌ترین</option>
              <option value="price-high">گران‌ترین</option>
              <option value="rating">بیشترین امتیاز</option>
              <option value="discount">بیشترین تخفیف</option>
            </select>

            <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {filteredProducts.length} لپ‌تاپ
              </span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <ElectronicsCategories
          categories={laptopCategories}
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

export default LaptopPage;
