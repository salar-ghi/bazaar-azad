import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { fetchGlobalSearch } from "@/lib/api";
import { toImageSrc } from "@/lib/base64";
import {
  formatWarrantyLabel,
  isProductOutOfStock,
  mapApiProduct,
} from "@/lib/category-mappers";
import { filterOutMockProducts } from "@/lib/mock-guard";
import {
  normalizeSearchBanners,
  resolveSearchCategoryHref,
} from "@/lib/global-search";
import { useBannerDevice } from "@/hooks/useHomeData";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 250;
const SEARCH_PREVIEW_LIMIT = 8;

const GlobalSearchBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const device = useBannerDevice();
  const containerRef = useRef<HTMLDivElement>(null);
  const lastRouteSearchRef = useRef<string>("");

  const [inputValue, setInputValue] = useState(() =>
    location.pathname === "/search"
      ? new URLSearchParams(location.search).get("q") ?? ""
      : "",
  );
  const [debouncedQuery, setDebouncedQuery] = useState(() =>
    inputValue.trim().length >= 2 ? inputValue.trim() : "",
  );
  const [isOpen, setIsOpen] = useState(false);

  // Sync input when user arrives on `/search?q=...` from external links or chips
  useEffect(() => {
    if (location.pathname !== "/search") {
      lastRouteSearchRef.current = "";
      return;
    }
    if (location.search === lastRouteSearchRef.current) return;
    lastRouteSearchRef.current = location.search;
    const routeQuery = new URLSearchParams(location.search).get("q") ?? "";
    setInputValue(routeQuery);
  }, [location.pathname, location.search]);

  // Debounce live search queries by 250ms
  useEffect(() => {
    const trimmed = inputValue.trim();
    if (trimmed.length < 2) {
      setDebouncedQuery("");
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  // Close dropdown on route change or outside pointer interaction
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["global-search", debouncedQuery],
    queryFn: ({ signal }) =>
      fetchGlobalSearch(debouncedQuery, SEARCH_PREVIEW_LIMIT, signal),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
    retry: 0,
  });

  const products = useMemo(
    () =>
      filterOutMockProducts(
        (data?.products ?? []).map((item) => mapApiProduct(item)),
      ).slice(0, SEARCH_PREVIEW_LIMIT),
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

  const trimmedInput = inputValue.trim();
  const hasAnyResults =
    products.length > 0 || categories.length > 0 || banners.length > 0;
  const showDropdown = isOpen && trimmedInput.length >= 2;
  const showSpinner =
    isFetching || (trimmedInput.length >= 2 && trimmedInput !== debouncedQuery);

  const submitSearch = (targetQuery = trimmedInput) => {
    setIsOpen(false);
    if (!targetQuery) {
      navigate("/search");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(targetQuery)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch();
  };

  const handleClear = () => {
    setInputValue("");
    setDebouncedQuery("");
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-3xl">
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Input
          type="search"
          role="combobox"
          aria-label="جستجو در محصولات، برندها و دسته‌بندی‌ها"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          value={inputValue}
          onChange={(e) => {
            const nextValue = e.target.value;
            setInputValue(nextValue);
            setIsOpen(nextValue.trim().length >= 2);
          }}
          onFocus={() => {
            if (inputValue.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setIsOpen(false);
            }
          }}
          placeholder="جستجو نام کالا، برند، دسته‌بندی یا ویژگی..."
          className="h-9 rounded-lg border-border bg-muted/70 pr-9 pl-8 text-xs focus-visible:ring-2 focus-visible:ring-primary/30 md:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          aria-label="جستجو"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
        >
          {showSpinner ? (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </button>
        {inputValue.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="پاک کردن جستجو"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          dir="rtl"
          className="fixed inset-x-3 top-14 sm:inset-x-0 sm:top-full sm:mt-1.5 sm:absolute z-[70] rounded-2xl border border-slate-200/90 bg-white shadow-2xl overflow-hidden"
        >
          <div className="max-h-[72vh] overflow-y-auto divide-y divide-slate-100">
            {isLoading && !data ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                در حال جستجو...
              </div>
            ) : !hasAnyResults && debouncedQuery === trimmedInput ? (
              <div className="px-4 py-7 text-center">
                <p className="text-xs sm:text-sm font-medium text-slate-700">
                  نتیجه‌ای برای «{trimmedInput}» پیدا نشد
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  عبارت دیگری امتحان کنید یا به صفحه جستجوی کامل بروید
                </p>
              </div>
            ) : (
              <>
                {categories.length > 0 && (
                  <div className="p-3 sm:p-3.5 bg-slate-50/60">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                      دسته‌بندی‌ها
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((cat) => (
                        <Link
                          key={`${cat.id}-${cat.name}`}
                          to={resolveSearchCategoryHref(cat)}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors"
                        >
                          <span>{cat.name}</span>
                          {typeof cat.productCount === "number" &&
                            cat.productCount > 0 && (
                              <span className="text-[10px] text-slate-400 tabular-nums">
                                ({cat.productCount.toLocaleString("fa-IR")})
                              </span>
                            )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {products.length > 0 && (
                  <div className="p-2.5 sm:p-3">
                    <div className="mb-1.5 px-1 text-[11px] font-bold text-slate-500">
                      محصولات
                    </div>
                    <div className="divide-y divide-slate-100/80">
                      {products.map((product) => {
                        const outOfStock = isProductOutOfStock(product);
                        const hasDiscount =
                          Boolean(product.discountPrice) &&
                          product.discountPrice! < product.price;
                        const finalPrice = hasDiscount
                          ? product.discountPrice!
                          : product.price;
                        const warrantyText = formatWarrantyLabel(product);
                        const thumb = toImageSrc(
                          product.thumbnailUrl || product.image,
                        );

                        return (
                          <Link
                            key={product.id}
                            to={`/product/${product.id}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50 transition-colors"
                          >
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-center">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={product.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-contain p-1"
                                />
                              ) : (
                                <Search className="h-4 w-4 text-slate-300" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="truncate text-xs sm:text-[13px] font-semibold text-slate-800">
                                {product.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {warrantyText && (
                                  <span className="inline-flex max-w-full items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-200/70">
                                    <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600" />
                                    <span className="truncate">{warrantyText}</span>
                                  </span>
                                )}
                                {product.brand && (
                                  <span className="text-[10px] text-slate-400">
                                    {product.brand}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="shrink-0 text-left">
                              {outOfStock ? (
                                <span className="text-[11px] font-semibold text-slate-400">
                                  ناموجود
                                </span>
                              ) : (
                                <div className="flex flex-col items-end">
                                  {hasDiscount && (
                                    <span className="text-[10px] text-slate-400 line-through tabular-nums">
                                      {product.price.toLocaleString("fa-IR")}
                                    </span>
                                  )}
                                  <span
                                    className={cn(
                                      "text-xs font-bold tabular-nums",
                                      hasDiscount
                                        ? "text-rose-600"
                                        : "text-slate-800",
                                    )}
                                  >
                                    {finalPrice.toLocaleString("fa-IR")}{" "}
                                    <span className="text-[10px] font-medium">
                                      تومان
                                    </span>
                                  </span>
                                </div>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {banners.length > 0 && (
                  <div className="p-3 sm:p-3.5 bg-gradient-to-l from-amber-50/50 to-white">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      پیشنهادها و بنرها
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {banners.map((banner) => {
                        const isInternal = banner.link.startsWith("/");
                        const content = (
                          <>
                            {banner.imageUrl && (
                              <img
                                src={banner.imageUrl}
                                alt={banner.title}
                                loading="lazy"
                                decoding="async"
                                className="h-9 w-16 shrink-0 rounded-md object-cover bg-slate-100"
                              />
                            )}
                            <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700">
                              {banner.title}
                            </span>
                            <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          </>
                        );
                        return isInternal ? (
                          <Link
                            key={banner.id}
                            to={banner.link}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 rounded-xl border border-amber-200/70 bg-white px-2.5 py-2 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                          >
                            {content}
                          </Link>
                        ) : (
                          <a
                            key={banner.id}
                            href={banner.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 rounded-xl border border-amber-200/70 bg-white px-2.5 py-2 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                          >
                            {content}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/90 px-3 py-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => submitSearch()}
              className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
            >
              <span>
                مشاهده همه نتایج برای «{trimmedInput}»
                {typeof data?.totalCount === "number" && data.totalCount > 0 && (
                  <span className="mr-1.5 font-normal text-slate-500 tabular-nums">
                    ({data.totalCount.toLocaleString("fa-IR")} مورد)
                  </span>
                )}
              </span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalSearchBar;
