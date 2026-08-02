
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import CoffeeHeader from '@/components/coffee/CoffeeHeader';
import CoffeeFilters from '@/components/coffee/CoffeeFilters';
import CoffeeTasteFilters from '@/components/coffee/CoffeeTasteFilters';
import CoffeeBanner from '@/components/coffee/CoffeeBanner';
import CoffeeSecondaryBanner from '@/components/coffee/CoffeeSecondaryBanner';
import CoffeePromoStrip from '@/components/coffee/CoffeePromoStrip';
import CoffeeProductsList from '@/components/coffee/CoffeeProductsList';
import CoffeeAromaSection from '@/components/coffee/CoffeeAromaSection';
import { coffeeProducts } from '@/data/coffee-data';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';
import { Product } from '@/types/product';

const productText = (product: Product) =>
  [product.name, product.description, ...Object.values(product.specs ?? {})].join(' ').toLowerCase();

const CoffeePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('همه انواع');
  const [selectedBrand, setSelectedBrand] = useState('همه برندها');
  const [selectedEquipment, setSelectedEquipment] = useState('همه تجهیزات');
  const [sortOption, setSortOption] = useState('popularity');

  // Coffee-specific enterprise filters
  const [roast, setRoast] = useState('همه');
  const [origin, setOrigin] = useState('همه');
  const [brew, setBrew] = useState('همه');

  const { data: apiData } = useCategoryData('coffee');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? coffeeProducts;

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = sourceProducts.filter(product => {
      const haystack = productText(product);
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = selectedType === 'همه انواع' || product.specs?.['نوع قهوه'] === selectedType || product.specs?.['نوع'] === selectedType;
      const matchesBrand = selectedBrand === 'همه برندها' || product.brand === selectedBrand;
      const matchesEquipment = selectedEquipment === 'همه تجهیزات' || product.specs?.['نوع'] === selectedEquipment;
      const matchesRoast = roast === 'همه' || haystack.includes(roast.toLowerCase());
      const matchesOrigin = origin === 'همه' || haystack.includes(origin.toLowerCase());
      const matchesBrew = brew === 'همه' || brew.split(' و ').some((b) => haystack.includes(b.toLowerCase()));

      return matchesSearch && matchesType && matchesBrand && matchesEquipment && matchesRoast && matchesOrigin && matchesBrew;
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
  }, [sourceProducts, searchTerm, selectedType, selectedBrand, selectedEquipment, sortOption, roast, origin, brew]);

  const resetTasteFilters = () => {
    setRoast('همه');
    setOrigin('همه');
    setBrew('همه');
  };

  // Split products into chunks for displaying with banners
  const productsPerRow = 8;
  const productChunks = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50/40 via-white to-orange-50/30">
      <SEO title={categorySeo['coffee'].title} description={categorySeo['coffee'].description} path={categorySeo['coffee'].path} keywords={categorySeo['coffee'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        <CoffeeHeader />
        
        <div className="container mx-auto px-3 md:px-4 py-6 md:py-8">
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

          <CoffeeTasteFilters
            roast={roast}
            setRoast={setRoast}
            origin={origin}
            setOrigin={setOrigin}
            brew={brew}
            setBrew={setBrew}
            resultCount={filteredAndSortedProducts.length}
            onReset={resetTasteFilters}
          />
          
          <CoffeeBanner />
          <CoffeePromoStrip />
          
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-extrabold text-amber-950 mb-4">
              محصولات قهوه و نوشیدنی ({filteredAndSortedProducts.length})
            </h2>
            
            {productChunks.map((chunk, index) => (
              <div key={index}>
                <CoffeeProductsList products={chunk} />
                
                {/* Add banners after every 2 rows of products */}
                {index === 0 && <CoffeeSecondaryBanner />}
                {index === 0 && <CoffeeAromaSection />}
                {index === 1 && <CoffeePromoStrip />}
                {index === 2 && <CoffeeSecondaryBanner />}
                {index > 2 && index % 2 === 0 && <CoffeePromoStrip />}
                {index > 2 && index % 2 === 1 && <CoffeeSecondaryBanner />}
              </div>
            ))}

            {productChunks.length === 0 && (
              <>
                <CoffeeSecondaryBanner />
                <CoffeeAromaSection />
              </>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default CoffeePage;
