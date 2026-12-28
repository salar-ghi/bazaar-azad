import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Cpu,
  Gamepad2,
  Laptop,
  Monitor,
  ShieldCheck,
  Sparkles,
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
import { laptopCategories } from "@/data/electronics-data";
import { useSubCategoryProducts } from "@/hooks/useCategoryProducts";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import type { Product } from "@/types/product";

const USE_CASE_KEYWORDS: Record<string, string[]> = {
  gaming: ["rog", "gaming", "گیمینگ", "rtx"],
  ultrabook: ["carbon", "xps", "spectre", "air", "الترابوک"],
  workstation: ["pro", "workstation", "مک‌بوک"],
  business: ["thinkpad", "business", "تجاری"],
  macbook: ["macbook", "مک‌بوک", "apple"],
};

const LaptopPage = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const { data: apiProducts, isLoading } = useSubCategoryProducts("electronics", "laptop");

  const laptopProducts = useMemo(() => {
    if (isLoading) return [];
    return apiProducts ?? [];
  }, [apiProducts, isLoading]);

  const useCaseScoped = useMemo(() => {
    if (activeCategory === "all") return laptopProducts;
    const keywords = USE_CASE_KEYWORDS[activeCategory] ?? [];
    if (!keywords.length) return laptopProducts;
    return laptopProducts.filter((product) =>
      keywords.some(
        (keyword) =>
          product.name.toLowerCase().includes(keyword) ||
          product.brand?.toLowerCase().includes(keyword) ||
          product.badge?.toLowerCase().includes(keyword),
      ),
    );
  }, [laptopProducts, activeCategory]);

  // Dynamic store-panel EAV attributes (incl. inherited) + product variants (Color, SSD Capacity)
  const facets = useFacetedFilters("laptop", useCaseScoped);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(facets.filtered, searchTerm, sortOption, facets.defs),
    [facets.filtered, facets.defs, searchTerm, sortOption],
  );

  const handleResetAll = () => {
    facets.reset();
    setActiveCategory("all");
    setSearchTerm("");
  };

  const activeFilterCount = facets.activeCount + (activeCategory !== "all" ? 1 : 0);

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: "laptop",
        categoryName: "لپ‌تاپ و نوت‌بوک",
        products: laptopProducts,
        path: "/category/laptop",
        ancestors: [{ name: "کالای دیجیتال", path: "/category/electronics" }],
      }),
    [laptopProducts],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-cyan-50/25"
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
        <CategoryHeroBanner
          breadcrumbLabel="لپ‌تاپ و نوت‌بوک"
          parentBreadcrumb={{ label: "کالای دیجیتال", to: "/category/electronics" }}
          eyebrow="لپ‌تاپ‌های گیمینگ، مهندسی و اداری"
          eyebrowIcon={<Laptop className="h-3.5 w-3.5 text-cyan-300" />}
          title="لپ‌تاپ"
          accentTitle="حرفه‌ای و مهندسی"
          description="بهترین انتخاب برای برنامه‌نویسی، طراحی، رندرینگ و گیمینگ با مشاوره تخصصی و گارانتی معتبر"
          gradientClass="from-[#070d19] via-[#0f1c2e] to-[#111827]"
          accentTextClass="from-cyan-300 via-sky-300 to-indigo-300"
          glowPrimaryClass="bg-cyan-500/25"
          glowSecondaryClass="bg-blue-500/20"
          imageUrl="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80&auto=format&fit=crop"
          imageAlt="لپ‌تاپ‌های حرفه‌ای"
          visualBadge="تا ۳ سال گارانتی رسمی"
          totalCount={laptopProducts.length}
          pills={[
            {
              icon: <Cpu className="h-3.5 w-3.5 text-cyan-300" />,
              label: "Core i9 / Apple M3",
            },
            {
              icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />,
              label: "تضمین اصالت",
            },
          ]}
          highlights={[
            {
              icon: <Gamepad2 className="h-4 w-4 text-cyan-300" />,
              title: "گیمینگ",
              subtitle: "RTX 4070 / 4080+",
              active: activeCategory === "gaming",
              onClick: () =>
                setActiveCategory((prev) => (prev === "gaming" ? "all" : "gaming")),
            },
            {
              icon: <Briefcase className="h-4 w-4 text-blue-300" />,
              title: "تجاری و اداری",
              subtitle: "ThinkPad / EliteBook",
              active: activeCategory === "business",
              onClick: () =>
                setActiveCategory((prev) => (prev === "business" ? "all" : "business")),
            },
            {
              icon: <Monitor className="h-4 w-4 text-indigo-300" />,
              title: "خلاقیت و طراحی",
              subtitle: "MacBook Pro / OLED",
              active: activeCategory === "macbook",
              onClick: () =>
                setActiveCategory((prev) => (prev === "macbook" ? "all" : "macbook")),
            },
            {
              icon: <Sparkles className="h-4 w-4 text-teal-300" />,
              title: "الترابوک سبک",
              subtitle: "باریک با شارژدهی بالا",
              active: activeCategory === "ultrabook",
              onClick: () =>
                setActiveCategory((prev) => (prev === "ultrabook" ? "all" : "ultrabook")),
            },
          ]}
        />

        <ElectronicsCategories
          categories={laptopCategories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <CategoryShell
          sidebar={<FacetSidebar filters={facets} />}
          accent="from-slate-900 to-cyan-600"
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder="جستجوی لپ‌تاپ، پردازنده، رم یا کارت گرافیک..."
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

export default LaptopPage;
