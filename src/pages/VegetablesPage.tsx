import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import VegetablesHeader from '@/components/vegetables/VegetablesHeader';
import VegetablesFilters from '@/components/vegetables/VegetablesFilters';
import VegetablesProductsList from '@/components/vegetables/VegetablesProductsList';
import VegetablesOrganicBanner from '@/components/vegetables/VegetablesOrganicBanner';
import SeasonalProductsSection from '@/components/vegetables/SeasonalProductsSection';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';

// Sample vegetables and fruits data
const vegetablesProducts = [
  {
    id: 101,
    name: "سیب سرخ",
    category: "vegetables",
    price: 33000,
    discountPrice: 28000,
    discountPercentage: 15,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?q=80&w=1374&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 100
  },
  {
    id: 102,
    name: "موز",
    category: "vegetables",
    price: 48000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1481349518771-20055b2a7b24?q=80&w=1439&auto=format&fit=crop",
    isNew: true,
    isFavorite: false,
    stock: 80
  },
  {
    id: 103,
    name: "پرتقال",
    category: "vegetables",
    price: 29000,
    discountPrice: 25000,
    discountPercentage: 14,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?q=80&w=1335&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 120
  },
  {
    id: 104,
    name: "گوجه فرنگی",
    category: "vegetables",
    price: 18000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?q=80&w=1470&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 150
  },
  {
    id: 105,
    name: "خیار",
    category: "vegetables",
    price: 15000,
    discountPrice: 12000,
    discountPercentage: 20,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?q=80&w=1374&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 200
  },
  {
    id: 106,
    name: "کیوی",
    category: "vegetables",
    price: 52000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1618897996318-5a901fa6ca71?q=80&w=1364&auto=format&fit=crop",
    isNew: true,
    isFavorite: false,
    stock: 75
  },
  {
    id: 107,
    name: "انگور",
    category: "vegetables",
    price: 64000,
    discountPrice: 52000,
    discountPercentage: 19,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?q=80&w=1335&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 60
  },
  {
    id: 108,
    name: "کاهو",
    category: "vegetables",
    price: 22000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.0,
    image: "https://images.unsplash.com/photo-1622205313162-be1d5712a43f?q=80&w=1374&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 90
  }
];

const VegetablesPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('popularity');

  const { data: apiData } = useCategoryData('vegetables');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = (apiProducts as typeof vegetablesProducts | undefined) ?? vegetablesProducts;
  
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
          <SeasonalProductsSection products={seasonalProducts} />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default VegetablesPage;
