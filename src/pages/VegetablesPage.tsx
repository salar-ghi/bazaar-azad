import React, { useMemo, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import VegetablesHeader from '@/components/vegetables/VegetablesHeader';
import VegetablesFilters from '@/components/vegetables/VegetablesFilters';
import VegetablesProductsList from '@/components/vegetables/VegetablesProductsList';
import VegetablesOrganicBanner from '@/components/vegetables/VegetablesOrganicBanner';
import SeasonalProductsSection from '@/components/vegetables/SeasonalProductsSection';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';

const VegetablesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('popularity');

  const { data: apiData } = useCategoryProducts('vegetables');
  const sourceProducts = useMemo(() => apiData?.products ?? [], [apiData]);
  
  // Filter products based on search term
  const filteredProducts = sourceProducts.filter(
    product => product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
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

  // Get seasonal products (products marked as new)
  const seasonalProducts = sourceProducts.filter(p => p.isNew);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <SEO title={categorySeo['vegetables'].title} description={categorySeo['vegetables'].description} path={categorySeo['vegetables'].path} keywords={categorySeo['vegetables'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        {/* Header Banner */}
        <VegetablesHeader searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        
        {/* Filters Section */}
        <VegetablesFilters sortOption={sortOption} setSortOption={setSortOption} />
        
        {/* Products Grid */}
        <div className="container mx-auto px-4 py-6">
          <VegetablesProductsList 
            products={sortedProducts} 
            title="محصولات میوه و سبزیجات"
            setSearchTerm={setSearchTerm}
          />
          
          {/* Special Banner */}
          <VegetablesOrganicBanner />
          
          {/* Seasonal Products */}
          {seasonalProducts.length > 0 && (
            <SeasonalProductsSection products={seasonalProducts} />
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default VegetablesPage;
