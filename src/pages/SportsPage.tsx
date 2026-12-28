import React, { useMemo, useState } from "react";
import { Award, Bike, Dumbbell, ShieldCheck, Target, Timer, Zap } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import { buildCategorySeo } from "@/lib/product-seo";
import CategoryHeroBanner from "@/components/category/CategoryHeroBanner";
import CategoryShell from "@/components/category/CategoryShell";
import FacetSidebar from "@/components/filters/FacetSidebar";
import ProductCard from "@/components/product/ProductCard";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import SportsGoalFilters, { fitnessGoals } from "@/components/sports/SportsGoalFilters";
import SportsWellnessSection from "@/components/sports/SportsWellnessSection";
import { Button } from "@/components/ui/button";
import { useSportsProducts } from "@/hooks/useLifestyleProducts";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import type { Product } from "@/types/product";

const SportsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [goal, setGoal] = useState("همه");
  const [place, setPlace] = useState("همه");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const { data: apiData, isLoading } = useSportsProducts();
  const sourceProducts = useMemo(
    () => (apiData?.products?.length ? apiData.products : []),
    [apiData],
  );
  const facets = useFacetedFilters("sports", sourceProducts);

  const filteredAndSortedProducts = useMemo(() => {
    const goalKeywords = fitnessGoals.find((g) => g.id === goal)?.keywords ?? [];

    const scoped = facets.filtered.filter((product) => {
      const haystack = [
        product.name,
        product.description,
        ...Object.values(product.specifications ?? {}),
        ...Object.values(product.specs ?? {}),
        ...Object.values(product.attributes ?? {}),
      ]
        .join(" ")
        .toLowerCase();

      const matchesGoal =
        goal === "همه" ||
        haystack.includes(goal.toLowerCase()) ||
        goalKeywords.some((k) => haystack.includes(k.toLowerCase()));
      const matchesPlace =
        place === "همه" || haystack.includes(place.toLowerCase());

      return matchesGoal && matchesPlace;
    });

    return filterAndSortProducts(scoped, searchTerm, sortOption, facets.defs);
  }, [searchTerm, sortOption, facets.filtered, facets.defs, goal, place]);

  const resetAllFilters = () => {
    facets.reset();
    setGoal("همه");
    setPlace("همه");
    setSearchTerm("");
  };

  const extraChips = useMemo(() => {
    const list = [...facets.activeChips];
    if (goal !== "همه") {
      list.push({
        id: "sportsGoal",
        group: "هدف تمرین",
        label: goal,
        onRemove: () => setGoal("همه"),
      });
    }
    if (place !== "همه") {
      list.push({
        id: "sportsPlace",
        group: "محیط تمرین",
        label: place,
        onRemove: () => setPlace("همه"),
      });
    }
    return list;
  }, [facets.activeChips, goal, place]);

  const activeFilterCount =
    [goal !== "همه", place !== "همه"].filter(Boolean).length + facets.activeCount;

  const sidebar = (
    <>
      <FacetSidebar filters={facets} />
      <SportsGoalFilters
        sidebar
        goal={goal}
        setGoal={setGoal}
        place={place}
        setPlace={setPlace}
        resultCount={filteredAndSortedProducts.length}
        onReset={resetAllFilters}
      />
    </>
  );

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: "sports",
        categoryName: "لوازم ورزشی",
        products: sourceProducts,
        path: "/category/sports",
      }),
    [sourceProducts],
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-cyan-50/35"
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
          breadcrumbLabel="لوازم ورزشی"
          eyebrow="تجهیزات حرفه‌ای ورزش و سلامت"
          eyebrowIcon={<Dumbbell className="h-3.5 w-3.5 text-cyan-300" />}
          title="لوازم ورزشی"
          accentTitle="و فیتنس تخصصی"
          description="بهترین تجهیزات ورزشی، پوشاک، کفش و لوازم کمپینگ از برندهای معتبر جهانی با گارانتی اصالت و ارسال سریع"
          gradientClass="from-[#052336] via-[#0b4b6b] to-[#0c3547]"
          accentTextClass="from-cyan-300 via-teal-200 to-emerald-300"
          glowPrimaryClass="bg-cyan-400/25"
          glowSecondaryClass="bg-teal-400/20"
          imageUrl="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=900&auto=format&fit=crop"
          imageAlt="تجهیزات ورزشی و بدنسازی"
          visualBadge="۱۰۰٪ اورجینال + ارسال سریع"
          totalCount={sourceProducts.length}
          pills={[
            {
              icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />,
              label: "گارانتی اصالت کالا",
            },
            {
              icon: <Timer className="h-3.5 w-3.5 text-cyan-300" />,
              label: "ارسال اکسپرس ۲۴ ساعته",
            },
          ]}
          highlights={[
            {
              icon: <Bike className="h-4 w-4 text-cyan-300" />,
              title: "۵۰۰+ محصول",
              subtitle: "تجهیزات ورزشی",
            },
            {
              icon: <Award className="h-4 w-4 text-amber-300" />,
              title: "۵۰+ برند",
              subtitle: "برندهای جهانی",
            },
            {
              icon: <Target className="h-4 w-4 text-rose-300" />,
              title: "۱۰۰٪ اصل",
              subtitle: "تضمین کیفیت",
            },
            {
              icon: <Dumbbell className="h-4 w-4 text-emerald-300" />,
              title: "خانگی و باشگاهی",
              subtitle: "برای هر سطح تمرین",
            },
          ]}
        />

        <CategoryShell
          sidebar={sidebar}
          accent="from-cyan-600 to-blue-600"
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder="جستجو در تجهیزات ورزشی، کفش، فیتنس..."
          sortOption={sortOption}
          setSortOption={setSortOption}
          resultCount={filteredAndSortedProducts.length}
          activeFilterCount={activeFilterCount}
          activeChips={extraChips}
          onReset={resetAllFilters}
        >
          <div className="space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200/80 bg-white p-3 space-y-3"
                  >
                    <div className="aspect-square bg-slate-200/80 animate-pulse rounded-xl" />
                    <div className="h-3.5 bg-slate-200/80 animate-pulse rounded w-1/3" />
                    <div className="h-4 bg-slate-200/80 animate-pulse rounded w-3/4" />
                    <div className="h-8 bg-slate-100 animate-pulse rounded-xl w-full" />
                  </div>
                ))}
              </div>
            ) : filteredAndSortedProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-cyan-200 bg-white/80 p-8 text-center text-sm font-semibold text-slate-600">
                در حال حاضر محصول ورزشی با این فیلترها ثبت نشده است یا در انتظار درج اطلاعات توسط ادمین است.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                {filteredAndSortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    mode="catalog"
                    attributeDefs={facets.defs}
                    showCompare
                    onQuickView={(p) => {
                      setQuickViewProduct(p);
                      setIsQuickViewOpen(true);
                    }}
                  />
                ))}
              </div>
            )}

            {/* Promo Banner — mobile & desktop responsive */}
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-l from-orange-500 via-rose-500 to-pink-600 p-5 sm:p-8 text-white shadow-lg">
              <div className="pointer-events-none absolute top-0 left-0 h-56 w-56 -translate-x-24 -translate-y-24 rounded-full bg-white/15 blur-2xl" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-slate-900">
                    <Zap className="h-3.5 w-3.5" />
                    فروش ویژه
                  </div>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-black">
                    تا ۴۰٪ تخفیف تجهیزات فیتنس
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-white/90">
                    فقط تا پایان هفته — ارسال سریع برای سفارش‌های منتخب
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => facets.update({ discounted: true })}
                  className="shrink-0 rounded-xl bg-white px-6 py-2.5 text-xs sm:text-sm font-bold text-rose-600 shadow-md hover:bg-rose-50"
                >
                  مشاهده تخفیف‌ها
                </Button>
              </div>
            </div>

            <SportsWellnessSection />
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

export default SportsPage;
