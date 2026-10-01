
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import CoffeeHeader from '@/components/coffee/CoffeeHeader';
import CoffeeTasteFilters from '@/components/coffee/CoffeeTasteFilters';
import CoffeeBanner from '@/components/coffee/CoffeeBanner';
import CoffeeSecondaryBanner from '@/components/coffee/CoffeeSecondaryBanner';
import CoffeePromoStrip from '@/components/coffee/CoffeePromoStrip';
import CoffeeProductsList from '@/components/coffee/CoffeeProductsList';
import CoffeeAromaSection from '@/components/coffee/CoffeeAromaSection';
import FacetSidebar from '@/components/filters/FacetSidebar';
import { useFacetedFilters } from '@/hooks/useFacetedFilters';
import CategoryShell, { SidebarBlock, SidebarSelect, SidebarSort } from '@/components/category/CategoryShell';
import { coffeeProducts, coffeeTypes, coffeeBrands, coffeeEquipment } from '@/data/coffee-data';
import { useCoffeeProducts } from '@/hooks/useCoffeeProducts';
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

  const { data: apiData } = useCoffeeProducts();
  const apiProducts = apiData?.products;
  const sourceProducts = apiProducts && apiProducts.length > 0 ? apiProducts : coffeeProducts;
  const facets = useFacetedFilters('coffee', sourceProducts);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = facets.filtered.filter(product => {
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
  }, [facets.filtered, searchTerm, selectedType, selectedBrand, selectedEquipment, sortOption, roast, origin, brew]);

  const resetAllFilters = () => {
    facets.reset();
    setRoast('همه');
    setOrigin('همه');
    setBrew('همه');
    setSelectedType('همه انواع');
    setSelectedBrand('همه برندها');
    setSelectedEquipment('همه تجهیزات');
  };

  const activeFilterCount = [
    selectedType !== 'همه انواع',
    selectedBrand !== 'همه برندها',
    selectedEquipment !== 'همه تجهیزات',
    roast !== 'همه',
    origin !== 'همه',
    brew !== 'همه',
  ].filter(Boolean).length + facets.activeCount;

  // Split products into chunks for displaying with banners
  const productsPerRow = 8;
  const productChunks = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  const sidebar = (
    <>
      <FacetSidebar filters={facets} />
      <SidebarBlock title="مرتب‌سازی و دسته‌بندی">
        <SidebarSort value={sortOption} onChange={setSortOption} />
        <SidebarSelect label="نوع قهوه" value={selectedType} onChange={setSelectedType} options={coffeeTypes} />
        <SidebarSelect label="تجهیزات" value={selectedEquipment} onChange={setSelectedEquipment} options={coffeeEquipment} />
      </SidebarBlock>

      <CoffeeTasteFilters
        sidebar
        roast={roast}
        setRoast={setRoast}
        origin={origin}
        setOrigin={setOrigin}
        brew={brew}
        setBrew={setBrew}
        resultCount={filteredAndSortedProducts.length}
        onReset={resetAllFilters}
      />
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50/40 via-white to-orange-50/30">
      <SEO title={categorySeo['coffee'].title} description={categorySeo['coffee'].description} path={categorySeo['coffee'].path} keywords={categorySeo['coffee'].keywords} />
      <Navbar />

      <main className="flex-grow">
        <CoffeeHeader />

        <div className="container mx-auto px-3 md:px-4 py-4 md:py-8">
          <CategoryShell
            sidebar={sidebar}
            accent="from-amber-700 to-orange-500"
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            searchPlaceholder="جستجوی قهوه و تجهیزات..."
            sortOption={sortOption}
            setSortOption={setSortOption}
            resultCount={filteredAndSortedProducts.length}
            activeFilterCount={activeFilterCount}
            onReset={resetAllFilters}
          >
            <div className="mb-6">
              <div className="flex items-end justify-between mb-4">
                <h1 className="text-lg md:text-2xl font-extrabold text-amber-950">
                  قهوه، نوشیدنی و تجهیزات
                </h1>
                <span className="text-[11px] md:text-xs font-semibold text-amber-900/60">
                  {filteredAndSortedProducts.length} کالا
                </span>
              </div>

              {productChunks.map((chunk, index) => (
                <div key={index}>
                  <CoffeeProductsList products={chunk} />

                  {index === 0 && <CoffeeBanner />}
                  {index === 0 && <CoffeeAromaSection />}
                  {index === 1 && <CoffeePromoStrip />}
                  {index === 2 && <CoffeeSecondaryBanner />}
                  {index > 2 && index % 2 === 0 && <CoffeePromoStrip />}
                  {index > 2 && index % 2 === 1 && <CoffeeSecondaryBanner />}
                </div>
              ))}

              {productChunks.length === 0 && (
                <>
                  <p className="rounded-2xl border border-amber-100 bg-white/70 p-8 text-center text-sm font-semibold text-amber-900/70">
                    کالایی با این فیلترها پیدا نشد. فیلترها را تغییر دهید.
                  </p>
                  <CoffeeBanner />
                  <CoffeeAromaSection />
                </>
              )}
            </div>
          </CategoryShell>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CoffeePage;
