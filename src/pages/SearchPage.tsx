import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  PackageSearch,
  Search,
  Sparkles,
  Tag,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/seo/SEO";
import CategoryShell from "@/components/category/CategoryShell";
import FacetSidebar from "@/components/filters/FacetSidebar";
import ProductCard from "@/components/product/ProductCard";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchGlobalSearch } from "@/lib/api";
import { mapApiProduct } from "@/lib/category-mappers";
import { filterOutMockProducts } from "@/lib/mock-guard";
import {
  normalizeSearchBanners,
  resolveSearchCategoryHref,
} from "@/lib/global-search";
import { useBannerDevice } from "@/hooks/useHomeData";
import { useFacetedFilters } from "@/hooks/useFacetedFilters";
import { filterAndSortProducts } from "@/lib/filters/sort";
import type { Product } from "@/types/product";

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const device = useBannerDevice();

  const routeQuery = (searchParams.get("q") ?? "").trim();
  const [pageQueryInput, setPageQueryInput] = useState(routeQuery);
  const [localFilterTerm, setLocalFilterTerm] = useState("");
  const [sortOption, setSortOption] = useState("popularity");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  useEffect(() => {
    setPageQueryInput(routeQuery);
    setLocalFilterTerm("");
  }, [routeQuery]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["global-search-page", routeQuery],
    queryFn: ({ signal }) => fetchGlobalSearch(routeQuery, 48, signal),
    enabled: routeQuery.length > 0,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
    retry: 0,
  });

  const baseProducts = useMemo(
    () =>
      filterOutMockProducts(
        (data?.products ?? []).map((item) => mapApiProduct(item)),
      ),
    [data?.products],
  );

  const categories = useMemo(
    () => (data?.categories ?? []).filter((cat) => Boolean(cat?.name?.trim())),
    [data?.categories],
  );

  const banners = useMemo(
    () => normalizeSearchBanners(data?.banners ?? [], device),
    [data?.banners, device],
  );

  const facets = useFacetedFilters("search", baseProducts);

  const products = useMemo(
    () =>
      filterAndSortProducts(
        facets.filtered,
        localFilterTerm,
        sortOption,
        facets.defs,
      ),
    [facets.filtered, facets.defs, localFilterTerm, sortOption],
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pageQueryInput.trim();
    const nextParams = new URLSearchParams(searchParams);
    if (trimmed) {
      nextParams.set("q", trimmed);
    } else {
      nextParams.delete("q");
    }
    setSearchParams(nextParams);
  };

  const handleResetFilters = () => {
    facets.reset();
    setLocalFilterTerm("");
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50/70"
    >
      <SEO
        title={
          routeQuery
            ? `نتایج جستجو برای «${routeQuery}»`
            : "جستجو در محصولات"
        }
        description="جستجوی سریع در میان محصولات، برندها، دسته‌بندی‌ها و پیشنهادهای ویژه فروشگاه bazarAzad."
        path="/search"
        noindex
      />
      <Navbar />

      <main className="flex-grow container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
        {/* Search Header Banner */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-base sm:text-xl font-extrabold text-slate-900">
                {routeQuery ? (
                  <>نتایج جستجو برای «{routeQuery}»</>
                ) : (
                  "جستجوی محصولات و دسته‌بندی‌ها"
                )}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {routeQuery
                  ? isLoading && !data
                    ? "در حال دریافت نتایج..."
                    : `${(data?.totalCount ?? products.length).toLocaleString("fa-IR")} نتیجه یافت شد`
                  : "نام کالا، برند، ویژگی یا عنوان دسته‌بندی مورد نظر خود را وارد کنید."}
              </p>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex w-full md:w-96 items-center gap-2"
            >
              <div className="relative flex-1">
                <Input
                  type="search"
                  value={pageQueryInput}
                  onChange={(e) => setPageQueryInput(e.target.value)}
                  placeholder="عبارت جستجو را تغییر دهید..."
                  className="h-9 rounded-xl pr-9 text-xs sm:text-sm"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
              <Button type="submit" size="sm" className="h-9 rounded-xl px-4">
                جستجو
              </Button>
            </form>
          </div>

          {/* Matching Categories */}
          {categories.length > 0 && (
            <div className="border-t border-slate-100 pt-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Tag className="h-3.5 w-3.5 text-primary" />
                دسته‌بندی‌های مرتبط
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <Link
                    key={`${cat.id}-${cat.name}`}
                    to={resolveSearchCategoryHref(cat)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
                  >
                    <span>{cat.name}</span>
                    {typeof cat.productCount === "number" &&
                      cat.productCount > 0 && (
                        <span className="text-[10px] opacity-80 tabular-nums">
                          ({cat.productCount.toLocaleString("fa-IR")})
                        </span>
                      )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Matching Banners */}
          {banners.length > 0 && (
            <div className="border-t border-slate-100 pt-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                پیشنهادها و بنرها
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {banners.map((banner) => {
                  const isInternal = banner.link.startsWith("/");
                  const cardContent = (
                    <>
                      {banner.imageUrl && (
                        <img
                          src={banner.imageUrl}
                          alt={banner.title}
                          loading="lazy"
                          decoding="async"
                          className="h-12 w-20 shrink-0 rounded-lg object-cover bg-slate-100"
                        />
                      )}
                      <span className="min-w-0 flex-1 truncate text-xs sm:text-sm font-semibold text-slate-800">
                        {banner.title}
                      </span>
                      <ChevronLeft className="h-4 w-4 shrink-0 text-slate-400" />
                    </>
                  );
                  return isInternal ? (
                    <Link
                      key={banner.id}
                      to={banner.link}
                      className="flex items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/40 p-2.5 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                    >
                      {cardContent}
                    </Link>
                  ) : (
                    <a
                      key={banner.id}
                      href={banner.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/40 p-2.5 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                    >
                      {cardContent}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {!routeQuery ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-800">
              برای شروع، عبارت مورد نظر خود را جستجو کنید
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              می‌توانید نام کالا، برند، ویژگی یا دسته‌بندی را وارد کنید.
            </p>
          </div>
        ) : (
          <CategoryShell
            sidebar={<FacetSidebar filters={facets} />}
            searchTerm={localFilterTerm}
            setSearchTerm={setLocalFilterTerm}
            searchPlaceholder="فیلتر در نتایج جستجو..."
            sortOption={sortOption}
            setSortOption={setSortOption}
            resultCount={products.length}
            activeFilterCount={facets.activeCount}
            activeChips={facets.activeChips}
            onReset={handleResetFilters}
          >
            {(isLoading || isFetching) && products.length === 0 ? (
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
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <PackageSearch className="h-6 w-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  محصولی مطابق جستجوی «{routeQuery}» یافت نشد
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-md">
                  املای عبارت را بررسی کنید، فیلترهای فعال را پاک کنید یا از کلیدواژه‌های ساده‌تر استفاده کنید.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {facets.activeCount > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      className="rounded-xl text-xs font-semibold"
                    >
                      پاک کردن فیلترها
                    </Button>
                  )}
                  <Button asChild size="sm" className="rounded-xl text-xs font-semibold">
                    <Link to="/category/all">مشاهده همه محصولات</Link>
                  </Button>
                </div>
              </div>
            )}
          </CategoryShell>
        )}
      </main>

      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />

      <Footer />
    </div>
  );
};

export default SearchPage;
