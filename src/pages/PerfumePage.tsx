
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PerfumeHeader from '@/components/perfume/PerfumeHeader';
import PerfumeFilters from '@/components/perfume/PerfumeFilters';
import PerfumeBanner from '@/components/perfume/PerfumeBanner';
import PerfumeSecondaryBanner from '@/components/perfume/PerfumeSecondaryBanner';
import PerfumePromoStrip from '@/components/perfume/PerfumePromoStrip';
import PerfumeProductsList from '@/components/perfume/PerfumeProductsList';
import { perfumeProducts } from '@/data/perfume-data';

const PerfumePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('همه برندها');
  const [selectedType, setSelectedType] = useState('همه انواع');
  const [selectedGender, setSelectedGender] = useState('همه');
  const [sortOption, setSortOption] = useState('popularity');

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = perfumeProducts.filter(product => {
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

  return (
    <div className="min-h-screen flex flex-col">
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
          <PerfumeSecondaryBanner />
          
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              محصولات عطر و ادکلن ({filteredAndSortedProducts.length})
            </h2>
            <PerfumeProductsList products={filteredAndSortedProducts} />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default PerfumePage;
