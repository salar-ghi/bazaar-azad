
import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import ToysBanner from '@/components/toys/ToysBanner';
import ToysCategories from '@/components/toys/ToysCategories';
import ToysPromoStrip from '@/components/toys/ToysPromoStrip';
import ToysProductGrid from '@/components/toys/ToysProductGrid';
import { toysProducts } from '@/data/toys-data';
import { Input } from '@/components/ui/input';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';

const ToysPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: apiData } = useCategoryData('toys');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? toysProducts;

  const filteredProducts = useMemo(() => {
    return sourceProducts.filter(product => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm, sourceProducts]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900">
      <SEO title={categorySeo['toys'].title} description={categorySeo['toys'].description} path={categorySeo['toys'].path} keywords={categorySeo['toys'].keywords} />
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

        <ToysProductGrid products={filteredProducts} />
      </main>

      <Footer />
    </div>
  );
};

export default ToysPage;
