import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Grid3X3, LayoutList } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ElectronicsBanner from '@/components/electronics/ElectronicsBanner';
import ElectronicsCategories from '@/components/electronics/ElectronicsCategories';
import ElectronicsPromoStrip from '@/components/electronics/ElectronicsPromoStrip';
import ElectronicsProductGrid from '@/components/electronics/ElectronicsProductGrid';
import { electronicsProducts, electronicsCategories } from '@/data/electronics-data';
import { Input } from '@/components/ui/input';

const ElectronicsPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const filteredProducts = useMemo(() => {
    let filtered = electronicsProducts;

    if (activeCategory !== 'all') {
      filtered = filtered.filter(product => product.category === activeCategory);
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
  }, [activeCategory, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Banner */}
        <ElectronicsBanner />

        {/* Promo Strip */}
        <ElectronicsPromoStrip />

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between p-6 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="relative flex-1 max-w-xl w-full">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="جستجوی محصول، برند یا مدل..."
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
                {filteredProducts.length} محصول
              </span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <ElectronicsCategories
          categories={electronicsCategories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* Products Grid */}
        <ElectronicsProductGrid products={filteredProducts} />
      </main>

      <Footer />
    </div>
  );
};

export default ElectronicsPage;
