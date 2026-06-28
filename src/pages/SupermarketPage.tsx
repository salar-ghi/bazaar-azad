
import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import SupermarketBanner from '@/components/supermarket/SupermarketBanner';
import SupermarketCategories from '@/components/supermarket/SupermarketCategories';
import PromotionSection from '@/components/supermarket/PromotionSection';
import DiscountedProductsSection from '@/components/supermarket/DiscountedProductsSection';
import NewProductsSection from '@/components/supermarket/NewProductsSection';
import ProductsSection from '@/components/supermarket/ProductsSection';
import SecondPromotionalBanner from '@/components/supermarket/SecondPromotionalBanner';
import { groceryProducts } from '@/data/supermarket-data';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';
import { useMemo } from 'react';

const SupermarketPage = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('popularity');

  const { data: apiData } = useCategoryData('supermarket');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? groceryProducts;

  // Filter products based on active category
  const filteredProducts = activeCategory === 'all' 
    ? sourceProducts 
    : sourceProducts.filter(product => product.category === activeCategory);

  // Sort products based on sort option
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      default: // popularity (default)
        return 0;
    }
  });
  
  // Get featured products for special sections
  const discountedProducts = groceryProducts.filter(p => p.discountPrice !== null);
  const newProducts = groceryProducts.filter(p => p.isNew);
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <SEO title={categorySeo['supermarket'].title} description={categorySeo['supermarket'].description} path={categorySeo['supermarket'].path} keywords={categorySeo['supermarket'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Banner */}
        <section className="relative">
          <SupermarketBanner />
        </section>
        
        {/* Categories Section */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <SupermarketCategories 
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
            />
          </div>
        </section>
        
        {/* Special Offers Carousel - With Vertical Title */}
        <DiscountedProductsSection products={discountedProducts} />
        
        {/* Promotional Banner */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <PromotionSection />
          </div>
        </section>
        
        {/* Main Products Section */}
        <ProductsSection
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          sortOption={sortOption}
          setSortOption={setSortOption}
          products={sortedProducts}
        />
        
        {/* Second Promotional Banner */}
        <SecondPromotionalBanner />
        
        {/* New Products Section - With Vertical Title */}
        <NewProductsSection products={newProducts} />
      </main>
      
      <Footer />
    </div>
  );
};

export default SupermarketPage;
