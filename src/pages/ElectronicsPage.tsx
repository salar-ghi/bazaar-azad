import React, { useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import { buildCategorySeo } from "@/lib/product-seo";
import ElectronicsBanner from "@/components/electronics/ElectronicsBanner";
import ElectronicsCategories from "@/components/electronics/ElectronicsCategories";
import ElectronicsPromoStrip from "@/components/electronics/ElectronicsPromoStrip";
import ElectronicsProductGrid from "@/components/electronics/ElectronicsProductGrid";
import CategoryShell from "@/components/category/CategoryShell";
import FacetSidebar from "@/components/filters/FacetSidebar";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { electronicsCategories } from "@/data/electronics-data";
import { Product } from "@/types/product";
import { useCategoryProducts } from "@/hooks/useCategoryProducts";
import { filterProductsBySlug } from "@/lib/services/categoryService";

const ElectronicsPage = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const { data: apiData, isLoading } = useCategoryProducts("electronics");
  const apiProducts = apiData?.products?.length ? apiData.products : undefined;

  const baseProducts = useMemo(
    () => (isLoading ? [] : (apiProducts ?? [])),
    [apiProducts, isLoading],
  );

  const scopedProducts = useMemo(() => {
    if (activeCategory === "all") return baseProducts;
    if (apiProducts) {
      const scoped = filterProductsBySlug(baseProducts, activeCategory);
      if (scoped.length) return scoped;
    }
    return baseProducts.filter(
      (p) => p.category.toLowerCase() === activeCategory.toLowerCase(),
    );
  }, [activeCategory, apiProducts, baseProducts]);

  // Dynamically resolves store-panel category attributes & product variants for the active slug
  const activeFacetSlug = activeCategory === "all" ? "electronics" : activeCategory;
  const facets = useFacetedFilters(activeFacetSlug, scopedProducts);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(facets.filtered, searchTerm, sortOption, facets.defs),
    [facets.filtered, facets.defs, searchTerm, sortOption],
  );

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  const handleClearFilters = () => {
    facets.reset();
    setActiveCategory("all");
    setSearchTerm("");
  };

  const activeFilterCount =
    facets.activeCount + (activeCategory !== "all" ? 1 : 0);

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: "electronics",
        categoryName: "کالای دیجیتال و الکترونیک",
        products: baseProducts,
        path: "/category/electronics",
      }),
    [baseProducts],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50/70"
    >
      <SEO
        title={seoData.title}
        description={seoData.description}
        path={seoData.path}
        keywords={seoData.keywords}
        jsonLd={seoData.jsonLd}
      />
      <Navbar />

      <main className="flex-grow container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
        <ElectronicsBanner
          onSelectSubCategory={setActiveCategory}
          totalCount={baseProducts.length}
        />

        <ElectronicsCategories
          categories={electronicsCategories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <CategoryShell
          sidebar={<FacetSidebar filters={facets} />}
          accent="from-slate-900 to-cyan-600"
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder="جستجوی محصول، برند، مدل یا مشخصات..."
          sortOption={sortOption}
          setSortOption={setSortOption}
          resultCount={filteredProducts.length}
          activeFilterCount={activeFilterCount}
          activeChips={facets.activeChips}
          onReset={handleClearFilters}
        >
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/80 bg-white p-3 space-y-3"
                >
                  <div className="aspect-square rounded-xl bg-slate-200/80 animate-pulse" />
                  <div className="h-3.5 w-1/3 rounded bg-slate-200/80 animate-pulse" />
                  <div className="h-4 w-5/6 rounded bg-slate-200/80 animate-pulse" />
                  <div className="h-8 w-full rounded-xl bg-slate-100 animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <ElectronicsProductGrid
              products={filteredProducts}
              attributeDefs={facets.defs}
              onQuickView={handleQuickView}
              onResetFilters={handleClearFilters}
            />
          )}
        </CategoryShell>

        <ElectronicsPromoStrip />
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

export default ElectronicsPage;
