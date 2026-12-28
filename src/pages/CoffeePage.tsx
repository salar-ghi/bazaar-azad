import React, { useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import { buildCategorySeo } from "@/lib/product-seo";
import CoffeeHeader from "@/components/coffee/CoffeeHeader";
import CoffeeTasteFilters from "@/components/coffee/CoffeeTasteFilters";
import CoffeeBanner from "@/components/coffee/CoffeeBanner";
import CoffeeSecondaryBanner from "@/components/coffee/CoffeeSecondaryBanner";
import CoffeePromoStrip from "@/components/coffee/CoffeePromoStrip";
import CoffeeProductsList from "@/components/coffee/CoffeeProductsList";
import CoffeeAromaSection from "@/components/coffee/CoffeeAromaSection";
import FacetSidebar from "@/components/filters/FacetSidebar";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import CategoryShell from "@/components/category/CategoryShell";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { useCoffeeProducts } from "@/hooks/useCoffeeProducts";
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

const CoffeePage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [roast, setRoast] = useState("همه");
  const [origin, setOrigin] = useState("همه");
  const [brew, setBrew] = useState("همه");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const { data: apiData, isLoading } = useCoffeeProducts();
  const sourceProducts = apiData?.products ?? [];
  const facets = useFacetedFilters("coffee", sourceProducts);

  const filteredAndSortedProducts = useMemo(() => {
    const tasteFiltered = facets.filtered.filter((product) => {
      const haystack = productText(product);
      const matchesRoast =
        roast === "همه" || haystack.includes(roast.toLowerCase());
      const matchesOrigin =
        origin === "همه" || haystack.includes(origin.toLowerCase());
      const matchesBrew =
        brew === "همه" ||
        brew.split(" و ").some((b) => haystack.includes(b.toLowerCase()));
      return matchesRoast && matchesOrigin && matchesBrew;
    });

    return filterAndSortProducts(tasteFiltered, searchTerm, sortOption, facets.defs);
  }, [facets.filtered, facets.defs, searchTerm, sortOption, roast, origin, brew]);

  const resetAllFilters = () => {
    facets.reset();
    setRoast("همه");
    setOrigin("همه");
    setBrew("همه");
    setSearchTerm("");
  };

  const extraChips = useMemo(() => {
    const list = [...facets.activeChips];
    if (roast !== "همه") {
      list.push({
        id: "roast",
        group: "رست",
        label: roast,
        onRemove: () => setRoast("همه"),
      });
    }
    if (origin !== "همه") {
      list.push({
        id: "origin",
        group: "منشأ",
        label: origin,
        onRemove: () => setOrigin("همه"),
      });
    }
    if (brew !== "همه") {
      list.push({
        id: "brew",
        group: "دم‌آوری",
        label: brew,
        onRemove: () => setBrew("همه"),
      });
    }
    return list;
  }, [facets.activeChips, roast, origin, brew]);

  const activeFilterCount =
    [roast !== "همه", origin !== "همه", brew !== "همه"].filter(Boolean).length +
    facets.activeCount;

  const productsPerRow = 8;
  const productChunks: Product[][] = [];
  for (let i = 0; i < filteredAndSortedProducts.length; i += productsPerRow) {
    productChunks.push(filteredAndSortedProducts.slice(i, i + productsPerRow));
  }

  const sidebar = (
    <>
      <FacetSidebar filters={facets} />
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

  const handleQuickView = (p: Product) => {
    setQuickViewProduct(p);
    setIsQuickViewOpen(true);
  };

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: "coffee",
        categoryName: "قهوه و تجهیزات باریستا",
        products: sourceProducts,
        path: "/category/coffee",
      }),
    [sourceProducts],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50/40 via-white to-orange-50/30"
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
        <CoffeeHeader totalCount={sourceProducts.length} />

        <div className="container mx-auto px-3 md:px-4 py-4 md:py-6">
          <CategoryShell
            sidebar={sidebar}
            accent="from-amber-700 to-orange-500"
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            searchPlaceholder="جستجوی دانه قهوه، اسپرسو، دستگاه و تجهیزات..."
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
                  <CoffeeProductsList
                    products={chunk}
                    attributeDefs={facets.defs}
                    onQuickView={handleQuickView}
                  />

                  {index === 0 && <CoffeeBanner />}
                  {index === 0 && <CoffeeAromaSection />}
                  {index === 1 && <CoffeePromoStrip />}
                  {index === 2 && <CoffeeSecondaryBanner />}
                  {index > 2 && index % 2 === 0 && <CoffeePromoStrip />}
                  {index > 2 && index % 2 === 1 && <CoffeeSecondaryBanner />}
                </div>
              ))}

              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 my-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-amber-100 bg-white p-3 space-y-3"
                    >
                      <div className="aspect-square bg-slate-200/80 animate-pulse rounded-xl" />
                      <div className="h-3.5 bg-slate-200/80 animate-pulse rounded w-1/3" />
                      <div className="h-4 bg-slate-200/80 animate-pulse rounded w-3/4" />
                      <div className="h-8 bg-slate-100 animate-pulse rounded-xl w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                productChunks.length === 0 && (
                  <>
                    <div className="rounded-2xl border border-dashed border-amber-200 bg-white/80 p-8 text-center text-sm font-semibold text-amber-900/70">
                      در حال حاضر کالایی با این فیلترها موجود نیست یا در انتظار ثبت توسط ادمین است.
                    </div>
                    <CoffeeBanner />
                    <CoffeeAromaSection />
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

export default CoffeePage;
