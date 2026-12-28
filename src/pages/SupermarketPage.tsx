
import React, { useMemo, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { buildCategorySeo } from '@/lib/product-seo';
import SupermarketBanner from '@/components/supermarket/SupermarketBanner';
import SupermarketCategories from '@/components/supermarket/SupermarketCategories';
import PromotionSection from '@/components/supermarket/PromotionSection';
import DiscountedProductsSection from '@/components/supermarket/DiscountedProductsSection';
import NewProductsSection from '@/components/supermarket/NewProductsSection';
import ProductsSection from '@/components/supermarket/ProductsSection';
import SecondPromotionalBanner from '@/components/supermarket/SecondPromotionalBanner';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';

const SupermarketPage = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('popularity');

  const { data: apiData } = useCategoryProducts('supermarket');
  const sourceProducts = useMemo(() => apiData?.products ?? [], [apiData]);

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
  const discountedProducts = sourceProducts.filter(
    (p) => p.discountPrice != null && p.discountPrice > 0 && p.discountPrice < p.price,
  );
  const newProducts = sourceProducts.filter((p) => p.isNew);
  
  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: 'supermarket',
        categoryName: 'سوپرمارکت آنلاین',
        products: sourceProducts,
        path: '/category/supermarket',
      }),
    [sourceProducts],
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <SEO
        title={seoData.title}
        description={seoData.description}
        path={seoData.path}
        keywords={seoData.keywords}
        jsonLd={seoData.jsonLd}
      />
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
        {discountedProducts.length > 0 && (
          <DiscountedProductsSection products={discountedProducts} />
        )}
        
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
        {newProducts.length > 0 && (
          <NewProductsSection products={newProducts} />
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default SupermarketPage;
