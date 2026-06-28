
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import CoffeeHeader from '@/components/coffee/CoffeeHeader';
import CoffeeFilters from '@/components/coffee/CoffeeFilters';
import CoffeeBanner from '@/components/coffee/CoffeeBanner';
import CoffeeSecondaryBanner from '@/components/coffee/CoffeeSecondaryBanner';
import CoffeePromoStrip from '@/components/coffee/CoffeePromoStrip';
import CoffeeProductsList from '@/components/coffee/CoffeeProductsList';
import { coffeeProducts } from '@/data/coffee-data';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';

const CoffeePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('همه انواع');
  const [selectedBrand, setSelectedBrand] = useState('همه برندها');
  const [selectedEquipment, setSelectedEquipment] = useState('همه تجهیزات');
  const [sortOption, setSortOption] = useState('popularity');

  const { data: apiData } = useCategoryData('coffee');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? coffeeProducts;

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = sourceProducts.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = selectedType === 'همه انواع' || product.specs?.['نوع قهوه'] === selectedType || product.specs?.['نوع'] === selectedType;
      const matchesBrand = selectedBrand === 'همه برندها' || product.brand === selectedBrand;
      const matchesEquipment = selectedEquipment === 'همه تجهیزات' || product.specs?.['نوع'] === selectedEquipment;
      
      return matchesSearch && matchesType && matchesBrand && matchesEquipment;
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
  }, [searchTerm, selectedType, selectedBrand, selectedEquipment, sortOption]);

  // Split products into chunks for displaying with banners
  const productsPerRow = 8;
  const productChunks = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={categorySeo['coffee'].title} description={categorySeo['coffee'].description} path={categorySeo['coffee'].path} keywords={categorySeo['coffee'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        <CoffeeHeader />
        
        <div className="container mx-auto px-4 py-8">
          <CoffeeFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            selectedEquipment={selectedEquipment}
            setSelectedEquipment={setSelectedEquipment}
            sortOption={sortOption}
            setSortOption={setSortOption}
          />
          
          <CoffeeBanner />
          <CoffeePromoStrip />
          
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              محصولات قهوه و کافی ({filteredAndSortedProducts.length})
            </h2>
            
            {productChunks.map((chunk, index) => (
              <div key={index}>
                <CoffeeProductsList products={chunk} />
                
                {/* Add banners after every 2 rows of products */}
                {index === 0 && <CoffeeSecondaryBanner />}
                {index === 1 && <CoffeePromoStrip />}
                {index === 2 && <CoffeeSecondaryBanner />}
                {index > 2 && index % 2 === 0 && <CoffeePromoStrip />}
                {index > 2 && index % 2 === 1 && <CoffeeSecondaryBanner />}
              </div>
            ))}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default CoffeePage;
