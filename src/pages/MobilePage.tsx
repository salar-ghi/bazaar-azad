import React, { useMemo, useState } from "react";
import {
  Battery,
  Camera,
  Cpu,
  HardDrive,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import { buildCategorySeo } from "@/lib/product-seo";
import CategoryHeroBanner from "@/components/category/CategoryHeroBanner";
import CategoryShell from "@/components/category/CategoryShell";
import FacetSidebar from "@/components/filters/FacetSidebar";
import ElectronicsCategories from "@/components/electronics/ElectronicsCategories";
import ElectronicsProductGrid from "@/components/electronics/ElectronicsProductGrid";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { mobileCategories } from "@/data/electronics-data";
import { useSubCategoryProducts } from "@/hooks/useCategoryProducts";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import type { Product } from "@/types/product";

const MobilePage = () => {
  const [activeBrandTab, setActiveBrandTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const { data: apiProducts, isLoading } = useSubCategoryProducts("electronics", "mobile");

  const mobileProducts = useMemo(() => {
    if (isLoading) return [];
    return apiProducts ?? [];
  }, [apiProducts, isLoading]);

  const brandScoped = useMemo(() => {
    if (activeBrandTab === "all") return mobileProducts;
    return mobileProducts.filter(
      (product) => product.brand?.toLowerCase() === activeBrandTab.toLowerCase(),
    );
  }, [mobileProducts, activeBrandTab]);

  // Dynamic store-panel EAV attributes (incl. inherited from Electronics) + variants (Color, Storage)
  const facets = useFacetedFilters("mobile", brandScoped);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(facets.filtered, searchTerm, sortOption, facets.defs),
    [facets.filtered, facets.defs, searchTerm, sortOption],
  );

  const handleResetAll = () => {
    facets.reset();
    setActiveBrandTab("all");
    setSearchTerm("");
  };

  const activeFilterCount = facets.activeCount + (activeBrandTab !== "all" ? 1 : 0);

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: "mobile",
        categoryName: "گوشی موبایل",
        products: mobileProducts,
        path: "/category/mobile",
        ancestors: [{ name: "کالای دیجیتال", path: "/category/electronics" }],
      }),
    [mobileProducts],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-indigo-50/30"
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
        {/* Static Enterprise Responsive Hero Banner */}
        <CategoryHeroBanner
          breadcrumbLabel="گوشی موبایل"
          parentBreadcrumb={{ label: "کالای دیجیتال", to: "/category/electronics" }}
          eyebrow="پرچمداران و گوشی‌های هوشمند"
          eyebrowIcon={<Smartphone className="h-3.5 w-3.5 text-purple-300" />}
          title="گوشی موبایل"
          accentTitle="با رجیستری و گارانتی اصل"
          description="جدیدترین مدل‌های آیفون، سامسونگ، شیائومی و گوگل پیکسل با تضمین اصالت، مقایسه تخصصی و ارسال اکسپرس"
          gradientClass="from-[#0f0a24] via-[#21124a] to-[#0f172a]"
          accentTextClass="from-purple-300 via-pink-300 to-cyan-300"
          glowPrimaryClass="bg-purple-500/30"
          glowSecondaryClass="bg-indigo-500/25"
          imageUrl="https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80&auto=format&fit=crop"
          imageAlt="گوشی‌های هوشمند پرچمدار"
          visualBadge="رجیستری قانونی + ۱۸ ماه گارانتی"
          totalCount={mobileProducts.length}
          pills={[
            {
              icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />,
              label: "رجیستری تضمینی",
            },
            {
              icon: <Truck className="h-3.5 w-3.5 text-purple-300" />,
              label: "ارسال ایمن و فوری",
            },
          ]}
          highlights={[
            {
              icon: <Cpu className="h-4 w-4 text-purple-300" />,
              title: "پردازنده پرچمدار",
              subtitle: "A17 Pro / Snapdragon",
            },
            {
              icon: <Camera className="h-4 w-4 text-pink-300" />,
              title: "دوربین حرفه‌ای",
              subtitle: "تا ۲۰۰ مگاپیکسل",
            },
            {
              icon: <Battery className="h-4 w-4 text-emerald-300" />,
              title: "شارژ سریع",
              subtitle: "تا ۱۲۰ وات",
            },
            {
              icon: <HardDrive className="h-4 w-4 text-cyan-300" />,
              title: "حافظه متنوع",
              subtitle: "۱۲۸GB تا ۱TB",
            },
          ]}
        />

        {/* Quick Brand Pills */}
        <ElectronicsCategories
          categories={mobileCategories}
          activeCategory={activeBrandTab}
          onCategoryChange={setActiveBrandTab}
        />

        {/* Dynamic Attributes & Variants Faceted Shell */}
        <CategoryShell
          sidebar={<FacetSidebar filters={facets} />}
          accent="from-indigo-700 to-purple-600"
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder="جستجوی مدل گوشی، برند، حافظه یا رنگ..."
          sortOption={sortOption}
          setSortOption={setSortOption}
          resultCount={filteredProducts.length}
          activeFilterCount={activeFilterCount}
          activeChips={facets.activeChips}
          onReset={handleResetAll}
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
              onQuickView={(p) => {
                setQuickViewProduct(p);
                setIsQuickViewOpen(true);
              }}
              onResetFilters={handleResetAll}
            />
          )}
        </CategoryShell>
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

export default MobilePage;
