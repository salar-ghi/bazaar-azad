import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  PackageSearch,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import CategoryHeroBanner from "@/components/category/CategoryHeroBanner";
import CategoryShell from "@/components/category/CategoryShell";
import FacetSidebar from "@/components/filters/FacetSidebar";
import ProductCard from "@/components/product/ProductCard";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { buildItemListJsonLd, buildListingKeywords } from "@/lib/product-seo";
import { categorySeo } from "@/lib/seo-config";
import { useCategoryProducts } from "@/hooks/useCategoryProducts";
import {
  findCategoryAncestors,
  findCategoryNode,
  getActiveTopCategories,
  getCategoryHref,
  useCategoryTree,
} from "@/hooks/useCategoryTree";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import type { Product } from "@/types/product";

const CATEGORY_NAME_MAP: Record<string, string> = {
  all: "همه محصولات",
  offers: "پیشنهادهای ویژه و تخفیف‌دار",
  electronics: "کالای دیجیتال",
  beauty: "آرایشی و بهداشتی",
  perfume: "عطر و ادکلن",
  skincare: "مراقبت پوست",
  mobile: "موبایل",
  laptop: "لپ‌تاپ",
  sports: "ورزشی",
  coffee: "قهوه و نوشیدنی",
  toys: "اسباب‌بازی",
  books: "کتاب و لوازم التحریر",
  fashion: "مد و پوشاک",
  home: "خانه و آشپزخانه",
};

const CATEGORY_THEMES: Record<
  string,
  { gradient: string; accentText: string; shellAccent: string }
> = {
  electronics: {
    gradient: "from-slate-950 via-slate-900 to-indigo-950",
    accentText: "from-cyan-300 to-indigo-300",
    shellAccent: "from-slate-900 to-cyan-600",
  },
  beauty: {
    gradient: "from-[#3b0a26] via-[#6b1442] to-[#2e1036]",
    accentText: "from-pink-200 to-amber-200",
    shellAccent: "from-rose-600 to-pink-500",
  },
  skincare: {
    gradient: "from-[#1c2b3a] via-[#34495e] to-[#263849]",
    accentText: "from-teal-200 to-emerald-200",
    shellAccent: "from-teal-600 to-emerald-500",
  },
  perfume: {
    gradient: "from-[#1c0c2b] via-[#361654] to-[#1a1030]",
    accentText: "from-amber-200 to-pink-200",
    shellAccent: "from-purple-600 to-pink-500",
  },
  sports: {
    gradient: "from-[#062233] via-[#0c4a6e] to-[#0f2937]",
    accentText: "from-cyan-200 to-emerald-200",
    shellAccent: "from-cyan-600 to-blue-600",
  },
  toys: {
    gradient: "from-[#431407] via-[#9a3412] to-[#7c2d12]",
    accentText: "from-amber-200 to-yellow-200",
    shellAccent: "from-orange-500 to-amber-500",
  },
  books: {
    gradient: "from-[#1c1917] via-[#292524] to-[#0f172a]",
    accentText: "from-amber-200 to-stone-200",
    shellAccent: "from-stone-800 to-amber-700",
  },
};

interface CategoryPageProps {
  categoryOverride?: string;
}

const CategoryPage: React.FC<CategoryPageProps> = ({ categoryOverride }) => {
  const { category: paramCategory = "" } = useParams();
  const category = categoryOverride ?? paramCategory;
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  useEffect(() => {
    setSearchTerm(urlQuery);
  }, [urlQuery]);

  const { data: categoryTree = [] } = useCategoryTree();
  const { data: apiData, isLoading } = useCategoryProducts(category);

  const matchedNode = useMemo(
    () => findCategoryNode(categoryTree, category),
    [categoryTree, category],
  );
  const ancestors = useMemo(
    () => findCategoryAncestors(categoryTree, category),
    [categoryTree, category],
  );
  const parentNode = ancestors.length > 0 ? ancestors[ancestors.length - 1] : undefined;

  const baseProducts = useMemo(() => {
    if (isLoading) return [];
    return apiData?.products ?? [];
  }, [apiData, isLoading]);

  const slugLower = category.toLowerCase();
  const isGenuinelyEmpty = !isLoading && baseProducts.length === 0;
  const fallbackSlug =
    parentNode && parentNode.totalProductCount > 0 ? String(parentNode.id) : "all";
  const { data: fallbackData } = useCategoryProducts(
    fallbackSlug,
    isGenuinelyEmpty && slugLower !== "all",
  );
  const suggestedProducts = useMemo(
    () => (fallbackData?.products ?? []).slice(0, 4),
    [fallbackData],
  );

  const activeCategoryLinks = useMemo(() => {
    const currentHref = matchedNode ? getCategoryHref(matchedNode) : `/category/${category}`;
    return getActiveTopCategories(categoryTree, 6).filter(
      (item) => item.totalProductCount > 0 && item.href !== currentHref,
    );
  }, [categoryTree, matchedNode, category]);

  // Dynamic store-panel EAV category attributes + product variants for ANY category route
  const facets = useFacetedFilters(category, baseProducts);

  const products = useMemo(
    () => filterAndSortProducts(facets.filtered, searchTerm, sortOption, facets.defs),
    [facets.filtered, facets.defs, searchTerm, sortOption],
  );

  const categoryName =
    CATEGORY_NAME_MAP[slugLower] ||
    matchedNode?.name ||
    apiData?.categoryName ||
    decodeURIComponent(category || "دسته‌بندی");
  const theme = CATEGORY_THEMES[slugLower] ?? {
    gradient: "from-[#0f172a] via-[#1e1b4b] to-[#172554]",
    accentText: "from-indigo-300 via-sky-200 to-cyan-300",
    shellAccent: "from-primary to-indigo-600",
  };

  const preset = category ? categorySeo[slugLower] : undefined;
  const seoTitle =
    preset?.title ?? `${categoryName} | خرید آنلاین با ضمانت اصالت`;
  const seoDescription =
    preset?.description ??
    `خرید آنلاین محصولات ${categoryName} با بهترین قیمت، ضمانت اصالت و ارسال سریع از فروشگاه bazarAzad.`;
  const seoKeywords = buildListingKeywords(products, [
    String(categoryName),
    "خرید آنلاین",
    "فروشگاه اینترنتی",
    `خرید ${categoryName}`,
    ...(preset?.keywords ?? []),
  ]);

  const handleReset = () => {
    facets.reset();
    setSearchTerm("");
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50/70"
    >
      <SEO
        title={seoTitle}
        description={seoDescription}
        path={slugLower === "offers" ? "/offers" : `/category/${category}`}
        keywords={seoKeywords}
        jsonLd={buildItemListJsonLd(String(categoryName), products)}
      />
      <Navbar />

      <main className="flex-grow container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
        <CategoryHeroBanner
          breadcrumbLabel={categoryName}
          eyebrow="مجموعه منتخب فروشگاه"
          eyebrowIcon={<Sparkles className="h-3.5 w-3.5 text-amber-300" />}
          title={categoryName}
          accentTitle="با تضمین اصالت"
          description={`بهترین و جدیدترین محصولات ${categoryName} با امکان فیلتر دقیق بر اساس ویژگی‌ها و تنوع کالا، قیمت رقابتی و ارسال سریع`}
          gradientClass={theme.gradient}
          accentTextClass={theme.accentText}
          totalCount={baseProducts.length}
          pills={[
            {
              icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />,
              label: "گارانتی اصالت کالا",
            },
            {
              icon: <Truck className="h-3.5 w-3.5 text-sky-300" />,
              label: "ارسال سریع سراسری",
            },
            {
              icon: <Tag className="h-3.5 w-3.5 text-amber-300" />,
              label: "بهترین قیمت بازار",
            },
          ]}
        />

        {matchedNode && matchedNode.children.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5">
            <span className="text-xs font-semibold text-slate-600 ml-1">زیردسته‌ها:</span>
            {matchedNode.children.map((sub) => {
              const subEmpty = sub.totalProductCount === 0;
              return (
                <Link
                  key={sub.id}
                  to={getCategoryHref(sub)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                    subEmpty
                      ? "border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300 hover:text-slate-600"
                      : "border-primary/20 bg-primary/5 font-medium text-primary hover:bg-primary/10"
                  }`}
                >
                  <span>{sub.name}</span>
                  {subEmpty ? (
                    <span className="text-[10px]">به‌زودی</span>
                  ) : (
                    <span className="text-[10px] opacity-80">
                      ({sub.totalProductCount.toLocaleString("fa-IR")})
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}

        <CategoryShell
          sidebar={<FacetSidebar filters={facets} />}
          accent={theme.shellAccent}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder={`جستجو در ${categoryName}...`}
          sortOption={sortOption}
          setSortOption={setSortOption}
          resultCount={products.length}
          activeFilterCount={facets.activeCount}
          activeChips={facets.activeChips}
          onReset={handleReset}
        >
          {isLoading && products.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3"
                >
                  <Skeleton className="aspect-square w-full rounded-xl" />
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-8 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
              {products.map((product) => (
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
          ) : isGenuinelyEmpty ? (
            <div className="space-y-6">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/90 px-6 py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <PackageSearch className="h-6 w-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  هنوز محصولی در دسته‌بندی «{categoryName}» ثبت نشده است
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-md">
                  به‌زودی کالاهای جدید به این بخش اضافه خواهد شد.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {parentNode && (
                    <Button asChild variant="outline" size="sm" className="gap-1.5 rounded-xl text-xs font-semibold">
                      <Link to={getCategoryHref(parentNode)}>
                        <ArrowRight className="h-3.5 w-3.5" />
                        بازگشت به دسته والد
                      </Link>
                    </Button>
                  )}
                  <Button asChild size="sm" className="gap-1.5 rounded-xl text-xs font-semibold">
                    <Link to="/category/all">
                      مشاهده همه محصولات
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>

                {activeCategoryLinks.length > 0 && (
                  <div className="mt-6 w-full max-w-xl border-t border-slate-100 pt-4">
                    <p className="text-xs font-medium text-slate-500 mb-2.5">
                      دسته‌بندی‌های دارای کالا:
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {activeCategoryLinks.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors"
                        >
                          <span>{item.label}</span>
                          <span className="text-[10px] text-slate-400">
                            ({item.totalProductCount.toLocaleString("fa-IR")})
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {suggestedProducts.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      {parentNode && parentNode.totalProductCount > 0
                        ? `محصولات موجود در ${parentNode.name}`
                        : "پیشنهادهای موجود فروشگاه"}
                    </h4>
                    <Link
                      to={
                        parentNode && parentNode.totalProductCount > 0
                          ? getCategoryHref(parentNode)
                          : "/category/all"
                      }
                      className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                    >
                      مشاهده همه
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                    {suggestedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        mode="catalog"
                        onQuickView={(p) => {
                          setQuickViewProduct(p);
                          setIsQuickViewOpen(true);
                        }}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/80 px-6 py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <PackageSearch className="h-6 w-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-800">
                محصولی یافت نشد
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                معیارهای جستجو یا فیلترهای انتخاب‌شده را تغییر دهید.
              </p>
              {(facets.activeCount > 0 || searchTerm.trim().length > 0) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="mt-4 gap-1.5 rounded-xl text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  حذف فیلترها
                </Button>
              )}
            </div>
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

export default CategoryPage;
