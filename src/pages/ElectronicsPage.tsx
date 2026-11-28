import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import ElectronicsBanner from '@/components/electronics/ElectronicsBanner';
import ElectronicsCategories from '@/components/electronics/ElectronicsCategories';
import ElectronicsPromoStrip from '@/components/electronics/ElectronicsPromoStrip';
import ElectronicsProductGrid from '@/components/electronics/ElectronicsProductGrid';
import FacetSidebar from '@/components/filters/FacetSidebar';
import { useFacetedFilters } from '@/hooks/useFacetedFilters';
import ElectronicsAdvancedFilters from '@/components/electronics/ElectronicsAdvancedFilters';
import ProductQuickViewModal from '@/components/product/ProductQuickViewModal';
import { electronicsProducts, electronicsCategories } from '@/data/electronics-data';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Product } from '@/types/product';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';
import { filterProductsBySlug } from '@/lib/services/categoryService';

const ElectronicsPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  
  // Quick view modal state
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  
  // Advanced filter states
  const minPrice = 0;
  const maxPrice = 200000000;
  const [priceRange, setPriceRange] = useState<[number, number]>([minPrice, maxPrice]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string[]>>({});

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  const handleClearFilters = () => {
    facets.reset();
    setPriceRange([minPrice, maxPrice]);
    setSelectedBrands([]);
    setSelectedSpecs({});
  };

  const { data: apiData, isLoading } = useCategoryProducts('electronics');
  const apiProducts = apiData?.products?.length ? apiData.products : undefined;

  const facets = useFacetedFilters('electronics', isLoading ? [] : (apiProducts ?? electronicsProducts));
  const hasActiveFilters = facets.activeCount > 0 || selectedBrands.length > 0 || 
    Object.values(selectedSpecs).some(s => s.length > 0) ||
    priceRange[0] > minPrice || priceRange[1] < maxPrice;


  const filteredProducts = useMemo(() => {
    let filtered = facets.filtered;

    // Category filter
    if (activeCategory !== 'all') {
      const scoped = apiProducts
        ? filterProductsBySlug(filtered, activeCategory)
        : [];
      filtered = scoped.length
        ? scoped
        : filtered.filter(product => product.category === activeCategory);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brand?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Price filter
    filtered = filtered.filter(product => {
      const price = product.discountPrice || product.price;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Brand filter
    if (selectedBrands.length > 0) {
      filtered = filtered.filter(product =>
        product.brand && selectedBrands.some(brand => 
          product.brand?.toLowerCase().includes(brand.toLowerCase())
        )
      );
    }

    // Sort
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
  }, [apiProducts, facets.filtered, activeCategory, searchTerm, sortBy, priceRange, selectedBrands, selectedSpecs]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <SEO title={categorySeo['electronics'].title} description={categorySeo['electronics'].description} path={categorySeo['electronics'].path} keywords={categorySeo['electronics'].keywords} />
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
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              className={`gap-2 rounded-xl h-12 ${hasActiveFilters ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600' : ''}`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              فیلترها
              {hasActiveFilters && (
                <span className="w-5 h-5 bg-cyan-500 text-white text-xs rounded-full flex items-center justify-center">
                  {facets.activeCount}
                </span>
              )}
            </Button>
            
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

        {/* Main Content with Filters */}
        <div className="flex gap-6">
          {/* Advanced Filters Panel */}
          <ElectronicsAdvancedFilters
            isOpen={showFilters}
            onClose={() => setShowFilters(false)}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            minPrice={minPrice}
            maxPrice={maxPrice}
            selectedBrands={selectedBrands}
            onBrandChange={setSelectedBrands}
            selectedSpecs={selectedSpecs}
            onSpecChange={setSelectedSpecs}
            onClearFilters={handleClearFilters}
            hasActive={hasActiveFilters}
          >
            <FacetSidebar filters={facets} className="border-0 bg-transparent shadow-none px-0" />
          </ElectronicsAdvancedFilters>

          {/* Products Grid */}
          <div className="flex-1">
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
              <ElectronicsProductGrid 
                products={filteredProducts} 
                onQuickView={handleQuickView}
              />
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </div>
  );
};

export default ElectronicsPage;
