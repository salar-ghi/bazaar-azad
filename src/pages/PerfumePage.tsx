
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import PerfumeHeader from '@/components/perfume/PerfumeHeader';
import PerfumeFilters from '@/components/perfume/PerfumeFilters';
import PerfumeNoteFilters, { scentFamilies } from '@/components/perfume/PerfumeNoteFilters';
import PerfumeBanner from '@/components/perfume/PerfumeBanner';
import PerfumeSecondaryBanner from '@/components/perfume/PerfumeSecondaryBanner';
import PerfumePromoStrip from '@/components/perfume/PerfumePromoStrip';
import PerfumeProductsList from '@/components/perfume/PerfumeProductsList';
import PerfumeScentJourney from '@/components/perfume/PerfumeScentJourney';
import PerfumeCollections from '@/components/perfume/PerfumeCollections';
import { perfumeProducts } from '@/data/perfume-data';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';
import { Product } from '@/types/product';

const productText = (product: Product) =>
  [product.name, product.description, ...Object.values(product.specs ?? {})].join(' ').toLowerCase();

const PerfumePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('همه برندها');
  const [selectedType, setSelectedType] = useState('همه انواع');
  const [selectedGender, setSelectedGender] = useState('همه');
  const [sortOption, setSortOption] = useState('popularity');

  // Perfume-specific enterprise filters
  const [scentFamily, setScentFamily] = useState('همه');
  const [occasion, setOccasion] = useState('همه');
  const [season, setSeason] = useState('همه');
  const [size, setSize] = useState('همه حجم‌ها');

  const { data: apiData } = useCategoryData('perfume');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? perfumeProducts;

  const filteredAndSortedProducts = useMemo(() => {
    const familyKeywords = scentFamilies.find((f) => f.id === scentFamily)?.keywords ?? [];

    let filtered = sourceProducts.filter(product => {
      const haystack = productText(product);
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = selectedBrand === 'همه برندها' || product.brand === selectedBrand;
      const matchesType = selectedType === 'همه انواع' || product.specs?.['نوع عطر'] === selectedType;
      const matchesGender = selectedGender === 'همه' || product.specs?.['جنسیت'] === selectedGender;
      const matchesFamily =
        scentFamily === 'همه' ||
        haystack.includes(scentFamily.toLowerCase()) ||
        familyKeywords.some((k) => haystack.includes(k.toLowerCase()));
      const matchesOccasion = occasion === 'همه' || haystack.includes(occasion.toLowerCase());
      const matchesSeason = season === 'همه' || haystack.includes(season.toLowerCase());
      const matchesSize = size === 'همه حجم‌ها' || haystack.includes(size.toLowerCase());

      return matchesSearch && matchesBrand && matchesType && matchesGender &&
        matchesFamily && matchesOccasion && matchesSeason && matchesSize;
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
  }, [sourceProducts, searchTerm, selectedBrand, selectedType, selectedGender, sortOption, scentFamily, occasion, season, size]);

  const resetNoteFilters = () => {
    setScentFamily('همه');
    setOccasion('همه');
    setSeason('همه');
    setSize('همه حجم‌ها');
  };

  // Split products into chunks for displaying with banners
  const productsPerRow = 8;
  const productChunks = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-50/40 via-white to-pink-50/30">
      <SEO title={categorySeo['perfume'].title} description={categorySeo['perfume'].description} path={categorySeo['perfume'].path} keywords={categorySeo['perfume'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        <PerfumeHeader />
        
        <div className="container mx-auto px-3 md:px-4 py-6 md:py-8">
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

          <PerfumeNoteFilters
            scentFamily={scentFamily}
            setScentFamily={setScentFamily}
            occasion={occasion}
            setOccasion={setOccasion}
            season={season}
            setSeason={setSeason}
            size={size}
            setSize={setSize}
            resultCount={filteredAndSortedProducts.length}
            onReset={resetNoteFilters}
          />
          
          <PerfumeBanner />
          <PerfumePromoStrip />
          
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-extrabold text-purple-950 mb-4">
              محصولات عطر و ادکلن ({filteredAndSortedProducts.length})
            </h2>
            
            {productChunks.map((chunk, index) => (
              <div key={index}>
                <PerfumeProductsList products={chunk} />
                
                {/* Add banners after every 2 rows of products */}
                {index === 0 && <PerfumeSecondaryBanner />}
                {index === 0 && <PerfumeScentJourney />}
                {index === 0 && <PerfumeCollections />}
                {index === 1 && <PerfumePromoStrip />}
                {index === 2 && <PerfumeSecondaryBanner />}
                {index > 2 && index % 2 === 0 && <PerfumePromoStrip />}
                {index > 2 && index % 2 === 1 && <PerfumeSecondaryBanner />}
              </div>
            ))}

            {/* Always show the immersive scent experience, even with few products */}
            {productChunks.length <= 1 && (
              <>
                {productChunks.length === 0 && <PerfumeSecondaryBanner />}
                {productChunks.length === 0 && (
                  <>
                    <PerfumeScentJourney />
                    <PerfumeCollections />
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default PerfumePage;
