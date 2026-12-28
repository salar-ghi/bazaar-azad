import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Award,
  Crown,
  Gift,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import { buildCategorySeo } from "@/lib/product-seo";
import CategoryHeroBanner from "@/components/category/CategoryHeroBanner";
import CategoryShell from "@/components/category/CategoryShell";
import FacetSidebar from "@/components/filters/FacetSidebar";
import ProductCard from "@/components/product/ProductCard";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import { useCategoryProducts } from "@/hooks/useCategoryProducts";
import {
  beautySubCategories,
  isSkincareProduct,
} from "@/data/beauty-data";
import type { Product } from "@/types/product";

const SUB_CATEGORY_KEYWORDS: Record<string, string[]> = {
  skincare: ["سرم", "کرم", "ماسک", "آبرسان", "مرطوب", "تونر", "پوست"],
  "eye-makeup": ["سایه", "ریمل", "خط چشم", "چشم"],
  lipstick: ["رژ", "لب"],
  perfume: ["عطر", "ادکلن", "ادو"],
  haircare: ["مو", "شامپو"],
  bodycare: ["بدن", "لوسیون"],
  sunscreen: ["ضد آفتاب", "آفتاب"],
  "gift-sets": ["ست", "پالت"],
};

const BeautyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isSkincare = searchParams.get("sub") === "skincare";

  const [activeSub, setActiveSub] = useState<string>(isSkincare ? "skincare" : "all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const { data: apiData, isLoading } = useCategoryProducts("beauty");
  const catalogSource = useMemo(
    () => (apiData?.products?.length ? apiData.products : []),
    [apiData],
  );

  const scopedProducts = useMemo(() => {
    if (activeSub === "all") return catalogSource;
    if (activeSub === "skincare") {
      return catalogSource.filter(isSkincareProduct);
    }
    const keywords = SUB_CATEGORY_KEYWORDS[activeSub] ?? [];
    if (!keywords.length) return catalogSource;
    return catalogSource.filter((p) =>
      keywords.some(
        (k) => p.name.includes(k) || (p.description ?? "").includes(k),
      ),
    );
  }, [activeSub, catalogSource]);

  const facets = useFacetedFilters("beauty", scopedProducts);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(facets.filtered, searchTerm, sortOption, facets.defs),
    [facets.filtered, facets.defs, searchTerm, sortOption],
  );

  const trending = useMemo(
    () => [...catalogSource].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [catalogSource],
  );

  const handleReset = () => {
    facets.reset();
    setActiveSub("all");
    setSearchTerm("");
  };

  const handleQuickView = (p: Product) => {
    setQuickViewProduct(p);
    setIsQuickViewOpen(true);
  };

  const activeFilterCount = facets.activeCount + (activeSub !== "all" ? 1 : 0);

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: isSkincare ? "skincare" : "beauty",
        categoryName: isSkincare ? "مراقبت پوست" : "آرایشی و بهداشتی",
        products: catalogSource,
        path: isSkincare ? "/category/beauty?sub=skincare" : "/category/beauty",
        ancestors: isSkincare
          ? [{ name: "آرایشی و بهداشتی", path: "/category/beauty" }]
          : undefined,
      }),
    [isSkincare, catalogSource],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-rose-50/40 via-white to-pink-50/30"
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
          breadcrumbLabel={isSkincare ? "مراقبت پوست" : "آرایشی و بهداشتی"}
          eyebrow="جشنواره زیبایی و مراقبت پوست"
          eyebrowIcon={<Crown className="h-3.5 w-3.5 text-amber-200" />}
          title={isSkincare ? "مراقبت پوست" : "آرایشی و بهداشتی"}
          accentTitle="اصل و تخصصی"
          description="برترین برندهای جهانی زیبایی، مراقبت پوست و آرایش با تضمین اصالت ۱۰۰٪، تاریخ انقضای معتبر و ارسال سریع"
          gradientClass="from-[#4a092b] via-[#831843] to-[#581c4f]"
          accentTextClass="from-amber-200 via-rose-200 to-pink-100"
          glowPrimaryClass="bg-rose-400/30"
          glowSecondaryClass="bg-amber-300/20"
          imageUrl="https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=900&auto=format&fit=crop"
          imageAlt="مجموعه آرایشی و بهداشتی اصل"
          visualBadge="تخفیف ویژه تا ۵۰٪"
          totalCount={catalogSource.length}
          pills={[
            {
              icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />,
              label: "تضمین اصالت ۱۰۰٪",
            },
            {
              icon: <Truck className="h-3.5 w-3.5 text-pink-200" />,
              label: "ارسال سریع و رایگان",
            },
            {
              icon: <Gift className="h-3.5 w-3.5 text-amber-200" />,
              label: "هدیه با خرید منتخب",
            },
          ]}
        />

        {/* Compact Sub-Category Pill Row (Desktop + Mobile friendly) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            type="button"
            onClick={() => setActiveSub("all")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
              activeSub === "all"
                ? "border-rose-600 bg-rose-600 text-white shadow-sm"
                : "border-rose-100 bg-white text-slate-700 hover:border-rose-300"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            همه محصولات
          </button>
          {beautySubCategories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() =>
                setActiveSub((prev) => (prev === cat.slug ? "all" : cat.slug))
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                activeSub === cat.slug
                  ? "border-rose-600 bg-rose-600 text-white shadow-sm"
                  : "border-rose-100 bg-white text-slate-700 hover:border-rose-300"
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Faceted Catalog Listing */}
        <CategoryShell
          sidebar={<FacetSidebar filters={facets} />}
          accent="from-rose-600 to-pink-500"
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder="جستجوی سرم، کرم، رژلب، برند یا نوع پوست..."
          sortOption={sortOption}
          setSortOption={setSortOption}
          resultCount={filteredProducts.length}
          activeFilterCount={activeFilterCount}
          activeChips={facets.activeChips}
          onReset={handleReset}
        >
          <div className="space-y-8">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-rose-100 bg-white p-3 space-y-3"
                  >
                    <div className="aspect-square bg-slate-200/80 animate-pulse rounded-xl" />
                    <div className="h-3.5 bg-slate-200/80 animate-pulse rounded w-1/3" />
                    <div className="h-4 bg-slate-200/80 animate-pulse rounded w-3/4" />
                    <div className="h-8 bg-slate-100 animate-pulse rounded-xl w-full" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    mode="catalog"
                    attributeDefs={facets.defs}
                    showCompare
                    onQuickView={handleQuickView}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-rose-200 bg-white/80 p-8 text-center text-sm font-semibold text-rose-900/70">
                در حال حاضر کالایی با این فیلترها موجود نیست یا در انتظار ثبت توسط ادمین است.
              </div>
            )}

            {/* Editorial Trending Row */}
            {trending.length > 0 && (
              <section className="rounded-3xl border border-rose-100/80 bg-white/85 p-4 sm:p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-900">
                    <TrendingUp className="h-5 w-5 text-rose-500" />
                    محبوب‌ترین‌های زیبایی
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                    <Award className="h-3.5 w-3.5" />
                    بالاترین امتیاز مشتریان
                  </span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                  {trending.map((p) => (
                    <ProductCard
                      key={`trend-${p.id}`}
                      product={p}
                      mode="catalog"
                      attributeDefs={facets.defs}
                      onQuickView={handleQuickView}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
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

export default BeautyPage;
