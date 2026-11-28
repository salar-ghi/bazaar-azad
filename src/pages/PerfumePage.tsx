
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import PerfumeHeader from '@/components/perfume/PerfumeHeader';
import PerfumeNoteFilters, { scentFamilies } from '@/components/perfume/PerfumeNoteFilters';
import PerfumeBanner from '@/components/perfume/PerfumeBanner';
import PerfumeSecondaryBanner from '@/components/perfume/PerfumeSecondaryBanner';
import PerfumePromoStrip from '@/components/perfume/PerfumePromoStrip';
import PerfumeProductsList from '@/components/perfume/PerfumeProductsList';
import PerfumeScentJourney from '@/components/perfume/PerfumeScentJourney';
import PerfumeCollections from '@/components/perfume/PerfumeCollections';
import FacetSidebar from '@/components/filters/FacetSidebar';
import { useFacetedFilters } from '@/hooks/useFacetedFilters';
import CategoryShell, { SidebarBlock, SidebarSelect, SidebarSort } from '@/components/category/CategoryShell';
import { perfumeProducts, perfumeBrands, perfumeTypes, perfumeGenders } from '@/data/perfume-data';
import { usePerfumeProducts } from '@/hooks/useLifestyleProducts';
import { Product } from '@/types/product';

const productSpec = (product: Product, key: string): string | undefined => {
  const val = product.specifications?.[key] ?? product.specs?.[key];
  return val == null ? undefined : String(val);
};

const productText = (product: Product) =>
  [
    product.name,
    product.description,
    ...Object.values(product.specifications ?? {}),
    ...Object.values(product.specs ?? {}),
  ]
    .join(' ')
    .toLowerCase();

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

  const { data: apiData, isLoading } = usePerfumeProducts();
  const sourceProducts = useMemo(
    () => (apiData?.products?.length ? apiData.products : []),
    [apiData],
  );
  const facets = useFacetedFilters('perfume', sourceProducts);

  const filteredAndSortedProducts = useMemo(() => {
    const familyKeywords = scentFamilies.find((f) => f.id === scentFamily)?.keywords ?? [];

    let filtered = facets.filtered.filter(product => {
      const haystack = productText(product);
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = selectedBrand === 'همه برندها' || product.brand === selectedBrand;
      const matchesType = selectedType === 'همه انواع' || productSpec(product, 'نوع عطر') === selectedType;
      const matchesGender = selectedGender === 'همه' || productSpec(product, 'جنسیت') === selectedGender;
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
  }, [facets.filtered, searchTerm, selectedBrand, selectedType, selectedGender, sortOption, scentFamily, occasion, season, size]);

  const resetAllFilters = () => {
    facets.reset();
    setScentFamily('همه');
    setOccasion('همه');
    setSeason('همه');
    setSize('همه حجم‌ها');
    setSelectedBrand('همه برندها');
    setSelectedType('همه انواع');
    setSelectedGender('همه');
  };

  const activeFilterCount = [
    selectedBrand !== 'همه برندها',
    selectedType !== 'همه انواع',
    selectedGender !== 'همه',
    scentFamily !== 'همه',
    occasion !== 'همه',
    season !== 'همه',
    size !== 'همه حجم‌ها',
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
        <SidebarSelect label="جنسیت" value={selectedGender} onChange={setSelectedGender} options={perfumeGenders} />
        <SidebarSelect label="نوع عطر" value={selectedType} onChange={setSelectedType} options={perfumeTypes} />
      </SidebarBlock>

      <PerfumeNoteFilters
        sidebar
        scentFamily={scentFamily}
        setScentFamily={setScentFamily}
        occasion={occasion}
        setOccasion={setOccasion}
        season={season}
        setSeason={setSeason}
        size={size}
        setSize={setSize}
        resultCount={filteredAndSortedProducts.length}
        onReset={resetAllFilters}
      />
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-50/40 via-white to-pink-50/30">
      <SEO title={categorySeo['perfume'].title} description={categorySeo['perfume'].description} path={categorySeo['perfume'].path} keywords={categorySeo['perfume'].keywords} />
      <Navbar />

      <main className="flex-grow">
        <PerfumeHeader />

        <div className="container mx-auto px-3 md:px-4 py-4 md:py-8">
          <CategoryShell
            sidebar={sidebar}
            accent="from-purple-600 to-pink-500"
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            searchPlaceholder="جستجوی عطر و ادکلن..."
            sortOption={sortOption}
            setSortOption={setSortOption}
            resultCount={filteredAndSortedProducts.length}
            activeFilterCount={activeFilterCount}
            onReset={resetAllFilters}
          >
            <div className="mb-6">
              <div className="flex items-end justify-between mb-4">
                <h1 className="text-lg md:text-2xl font-extrabold text-purple-950">
                  عطر و ادکلن اصل
                </h1>
                <span className="text-[11px] md:text-xs font-semibold text-purple-900/60">
                  {filteredAndSortedProducts.length} کالا
                </span>
              </div>

              {productChunks.map((chunk, index) => (
                <div key={index}>
                  <PerfumeProductsList products={chunk} />

                  {index === 0 && <PerfumeBanner />}
                  {index === 0 && <PerfumeScentJourney />}
                  {index === 1 && <PerfumePromoStrip />}
                  {index === 1 && <PerfumeCollections />}
                  {index === 2 && <PerfumeSecondaryBanner />}
                  {index > 2 && index % 2 === 0 && <PerfumePromoStrip />}
                  {index > 2 && index % 2 === 1 && <PerfumeSecondaryBanner />}
                </div>
              ))}

              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-xl bg-white space-y-3">
                      <div className="h-44 bg-gray-200 animate-pulse rounded-lg" />
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : productChunks.length <= 1 && (
                <>
                  {productChunks.length === 0 && (
                    <p className="rounded-2xl border border-purple-100 bg-white/70 p-8 text-center text-sm font-semibold text-purple-900/70">
                      در حال حاضر کالایی در این بخش موجود نیست یا در انتظار ثبت توسط ادمین است.
                    </p>
                  )}
                  {productChunks.length === 0 && <PerfumeBanner />}
                  {productChunks.length === 0 && (
                    <>
                      <PerfumeScentJourney />
                      <PerfumeCollections />
                    </>
                  )}
                  {productChunks.length === 1 && <PerfumeCollections />}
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

export default PerfumePage;
