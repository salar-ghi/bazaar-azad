import React, { useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import { buildCategorySeo } from "@/lib/product-seo";
import PerfumeHeader from "@/components/perfume/PerfumeHeader";
import PerfumeNoteFilters, {
  scentFamilies,
} from "@/components/perfume/PerfumeNoteFilters";
import PerfumeBanner from "@/components/perfume/PerfumeBanner";
import PerfumeSecondaryBanner from "@/components/perfume/PerfumeSecondaryBanner";
import PerfumePromoStrip from "@/components/perfume/PerfumePromoStrip";
import PerfumeProductsList from "@/components/perfume/PerfumeProductsList";
import PerfumeScentJourney from "@/components/perfume/PerfumeScentJourney";
import PerfumeCollections from "@/components/perfume/PerfumeCollections";
import FacetSidebar from "@/components/filters/FacetSidebar";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import CategoryShell from "@/components/category/CategoryShell";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { usePerfumeProducts } from "@/hooks/useLifestyleProducts";
import type { Product } from "@/types/product";

const productText = (product: Product) =>
  [
    product.name,
    product.description,
    ...Object.values(product.specifications ?? {}),
    ...Object.values(product.specs ?? {}),
    ...Object.values(product.attributes ?? {}),
  ]
    .join(" ")
    .toLowerCase();

const PerfumePage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Perfume editorial scent filters (complement dynamic EAV attributes & variants in FacetSidebar)
  const [scentFamily, setScentFamily] = useState("همه");
  const [occasion, setOccasion] = useState("همه");
  const [season, setSeason] = useState("همه");
  const [size, setSize] = useState("همه حجم‌ها");

  const { data: apiData, isLoading } = usePerfumeProducts();
  const sourceProducts = useMemo(
    () => (apiData?.products?.length ? apiData.products : []),
    [apiData],
  );
  const facets = useFacetedFilters("perfume", sourceProducts);

  const filteredAndSortedProducts = useMemo(() => {
    const familyKeywords =
      scentFamilies.find((f) => f.id === scentFamily)?.keywords ?? [];

    const scentFiltered = facets.filtered.filter((product) => {
      const haystack = productText(product);
      const matchesFamily =
        scentFamily === "همه" ||
        haystack.includes(scentFamily.toLowerCase()) ||
        familyKeywords.some((k) => haystack.includes(k.toLowerCase()));
      const matchesOccasion =
        occasion === "همه" || haystack.includes(occasion.toLowerCase());
      const matchesSeason =
        season === "همه" || haystack.includes(season.toLowerCase());
      const matchesSize =
        size === "همه حجم‌ها" || haystack.includes(size.toLowerCase());

      return matchesFamily && matchesOccasion && matchesSeason && matchesSize;
    });

    return filterAndSortProducts(scentFiltered, searchTerm, sortOption, facets.defs);
  }, [
    facets.filtered,
    facets.defs,
    searchTerm,
    sortOption,
    scentFamily,
    occasion,
    season,
    size,
  ]);

  const resetAllFilters = () => {
    facets.reset();
    setScentFamily("همه");
    setOccasion("همه");
    setSeason("همه");
    setSize("همه حجم‌ها");
    setSearchTerm("");
  };

  const extraChips = useMemo(() => {
    const list = [...facets.activeChips];
    if (scentFamily !== "همه") {
      list.push({
        id: "scentFamily",
        group: "خانواده بویایی",
        label: scentFamily,
        onRemove: () => setScentFamily("همه"),
      });
    }
    if (occasion !== "همه") {
      list.push({
        id: "occasion",
        group: "موقعیت",
        label: occasion,
        onRemove: () => setOccasion("همه"),
      });
    }
    if (season !== "همه") {
      list.push({
        id: "season",
        group: "فصل",
        label: season,
        onRemove: () => setSeason("همه"),
      });
    }
    if (size !== "همه حجم‌ها") {
      list.push({
        id: "perfumeSize",
        group: "حجم",
        label: size,
        onRemove: () => setSize("همه حجم‌ها"),
      });
    }
    return list;
  }, [facets.activeChips, scentFamily, occasion, season, size]);

  const activeFilterCount =
    [
      scentFamily !== "همه",
      occasion !== "همه",
      season !== "همه",
      size !== "همه حجم‌ها",
    ].filter(Boolean).length + facets.activeCount;

  const productsPerRow = 8;
  const productChunks: Product[][] = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  const sidebar = (
    <>
      <FacetSidebar filters={facets} />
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

  const handleQuickView = (p: Product) => {
    setQuickViewProduct(p);
    setIsQuickViewOpen(true);
  };

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: "perfume",
        categoryName: "عطر و ادکلن",
        products: sourceProducts,
        path: "/category/perfume",
      }),
    [sourceProducts],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-purple-50/40 via-white to-pink-50/30"
    >
      <SEO
        title={seoData.title}
        description={seoData.description}
        path={seoData.path}
        keywords={seoData.keywords}
        jsonLd={seoData.jsonLd}
      />
      <Navbar />

      <main className="flex-grow">
        <PerfumeHeader totalCount={sourceProducts.length} />

        <div className="container mx-auto px-3 md:px-4 py-4 md:py-6">
          <CategoryShell
            sidebar={sidebar}
            accent="from-purple-600 to-pink-500"
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            searchPlaceholder="جستجوی عطر، ادکلن، برند یا نت بویایی..."
            sortOption={sortOption}
            setSortOption={setSortOption}
            resultCount={filteredAndSortedProducts.length}
            activeFilterCount={activeFilterCount}
            activeChips={extraChips}
            onReset={resetAllFilters}
          >
            <div className="space-y-6">
              {productChunks.map((chunk, index) => (
                <div key={index} className="space-y-6">
                  <PerfumeProductsList
                    products={chunk}
                    attributeDefs={facets.defs}
                    onQuickView={handleQuickView}
                  />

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
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 my-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-purple-100 bg-white p-3 space-y-3"
                    >
                      <div className="aspect-square bg-slate-200/80 animate-pulse rounded-xl" />
                      <div className="h-3.5 bg-slate-200/80 animate-pulse rounded w-1/3" />
                      <div className="h-4 bg-slate-200/80 animate-pulse rounded w-3/4" />
                      <div className="h-8 bg-slate-100 animate-pulse rounded-xl w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                productChunks.length <= 1 && (
                  <>
                    {productChunks.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-purple-200 bg-white/80 p-8 text-center text-sm font-semibold text-purple-900/70">
                        در حال حاضر کالایی با این فیلترها موجود نیست یا در انتظار ثبت توسط ادمین است.
                      </div>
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
                )
              )}
            </div>
          </CategoryShell>
        </div>
      </main>

      <Footer />

      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </div>
  );
};

export default PerfumePage;
