
import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { buildCategorySeo } from '@/lib/product-seo';
import ToysBanner from '@/components/toys/ToysBanner';
import ToysCategories from '@/components/toys/ToysCategories';
import ToysPromoStrip from '@/components/toys/ToysPromoStrip';
import ToysProductGrid from '@/components/toys/ToysProductGrid';
import { Input } from '@/components/ui/input';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';

const ToysPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: apiData, isLoading } = useCategoryProducts('toys');
  const sourceProducts = useMemo(() => apiData?.products ?? [], [apiData]);

  const filteredProducts = useMemo(() => {
    return sourceProducts.filter(product => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm, sourceProducts]);

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: 'toys',
        categoryName: 'اسباب‌بازی',
        products: sourceProducts,
        path: '/category/toys',
      }),
    [sourceProducts],
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900">
      <SEO
        title={seoData.title}
        description={seoData.description}
        path={seoData.path}
        keywords={seoData.keywords}
        jsonLd={seoData.jsonLd}
      />
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <ToysBanner />
        
        <ToysPromoStrip />

        {/* Search */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="جستجوی اسباب‌بازی..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-12 py-6 rounded-2xl border-2 border-purple-200/50 focus:border-purple-400 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg text-lg"
            />
          </div>
        </div>

        <ToysCategories 
          activeCategory={activeCategory} 
          onCategoryChange={setActiveCategory} 
        />

        {/* Results count */}
        <div className="text-center mb-6">
          <p className="text-muted-foreground">
            <span className="font-bold text-foreground">{filteredProducts.length}</span> محصول یافت شد
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[340px] rounded-2xl bg-white/80 animate-pulse border border-purple-100" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <ToysProductGrid products={filteredProducts} />
        ) : (
          <div className="rounded-2xl border border-dashed border-purple-200 bg-white/80 p-10 text-center text-sm font-semibold text-purple-900/70">
            در حال حاضر اسباب‌بازی‌ای با این فیلترها موجود نیست یا در انتظار ثبت توسط ادمین است.
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ToysPage;
