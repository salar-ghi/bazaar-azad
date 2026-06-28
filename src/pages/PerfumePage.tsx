
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import PerfumeHeader from '@/components/perfume/PerfumeHeader';
import PerfumeFilters from '@/components/perfume/PerfumeFilters';
import PerfumeBanner from '@/components/perfume/PerfumeBanner';
import PerfumeSecondaryBanner from '@/components/perfume/PerfumeSecondaryBanner';
import PerfumePromoStrip from '@/components/perfume/PerfumePromoStrip';
import PerfumeProductsList from '@/components/perfume/PerfumeProductsList';
import { perfumeProducts } from '@/data/perfume-data';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';

const PerfumePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('همه برندها');
  const [selectedType, setSelectedType] = useState('همه انواع');
  const [selectedGender, setSelectedGender] = useState('همه');
  const [sortOption, setSortOption] = useState('popularity');

  const { data: apiData } = useCategoryData('perfume');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? perfumeProducts;

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = sourceProducts.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = selectedBrand === 'همه برندها' || product.brand === selectedBrand;
      const matchesType = selectedType === 'همه انواع' || product.specs?.['نوع عطر'] === selectedType;
      const matchesGender = selectedGender === 'همه' || product.specs?.['جنسیت'] === selectedGender;
      
      return matchesSearch && matchesBrand && matchesType && matchesGender;
    });

    // Sort products
    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'price-asc':
          return (a.discountPrice || a.price) - (b.discountPrice || b.price);
        case 'price-desc':
          return (b.discountPrice || b.price) - (a.discountPrice || a.price);
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return b.id - a.id;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchTerm, selectedBrand, selectedType, selectedGender, sortOption]);

  // Split products into chunks for displaying with banners
  const productsPerRow = 8;
  const productChunks = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={categorySeo['perfume'].title} description={categorySeo['perfume'].description} path={categorySeo['perfume'].path} keywords={categorySeo['perfume'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        <PerfumeHeader />
        
        <div className="container mx-auto px-4 py-8">
          <PerfumeFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedGender={selectedGender}
            setSelectedGender={setSelectedGender}
            sortOption={sortOption}
            setSortOption={setSortOption}
          />
          
          <PerfumeBanner />
          <PerfumePromoStrip />
          
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              محصولات عطر و ادکلن ({filteredAndSortedProducts.length})
            </h2>
            
            {productChunks.map((chunk, index) => (
              <div key={index}>
                <PerfumeProductsList products={chunk} />
                
                {/* Add banners after every 2 rows of products */}
                {index === 0 && <PerfumeSecondaryBanner />}
                {index === 1 && <PerfumePromoStrip />}
                {index === 2 && <PerfumeSecondaryBanner />}
                {index > 2 && index % 2 === 0 && <PerfumePromoStrip />}
                {index > 2 && index % 2 === 1 && <PerfumeSecondaryBanner />}
              </div>
            ))}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default PerfumePage;
