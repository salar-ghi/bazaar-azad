import React, { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowDownUp,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActiveFilterChip } from "@/lib/filters/types";
import { trackActivity, trackActivityDebounced } from "@/lib/activity";

export const sortOptions = [
  { value: "popularity", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "discount", label: "بیشترین تخفیف" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "rating", label: "بالاترین امتیاز" },
];

interface CategoryShellProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  /** tailwind gradient stops, e.g. "from-purple-600 to-pink-500" */
  accent?: string;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  searchPlaceholder?: string;
  sortOption: string;
  setSortOption: (v: string) => void;
  resultCount: number;
  activeFilterCount?: number;
  activeChips?: ActiveFilterChip[];
  onReset?: () => void;
  /** Optional header strip above the product list (e.g. category title or sub-category pills) */
  topSlot?: React.ReactNode;
}

const fa = (n: number) => n.toLocaleString("fa-IR");

/**
 * Enterprise Digikala-inspired category shell:
 *  - Desktop: sticky RTL right filter rail + horizontal sort bar + active filter chips + product canvas
 *  - Mobile: frosted sticky search/filter/sort bar + slide-in filter sheet + bottom sort sheet + active chips
 */
const CategoryShell: React.FC<CategoryShellProps> = ({
  sidebar,
  children,
  accent = "from-primary to-primary",
  searchTerm,
  setSearchTerm,
  searchPlaceholder = "جستجو در محصولات این دسته...",
  sortOption,
  setSortOption,
  resultCount,
  activeFilterCount = 0,
  activeChips = [],
  onReset,
  topSlot,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const lastSearchRef = useRef("");

  // Debounced search query telemetry (captures zero-result queries for catalog expansion)
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      lastSearchRef.current = "";
      return;
    }
    if (trimmed === lastSearchRef.current) return;
    lastSearchRef.current = trimmed;

    trackActivityDebounced("category-search", 800, {
      eventType: "search_performed",
      entityType: "search",
      quantity: resultCount,
      metadata: {
        query: trimmed,
        resultCount,
        isZeroResult: resultCount === 0,
        scope: "category",
      },
    });
  }, [searchTerm, resultCount]);

  const handleSortSelect = (nextSort: string) => {
    if (nextSort !== sortOption) {
      trackActivity({
        eventType: "filter_applied",
        entityType: "category",
        quantity: resultCount,
        metadata: {
          action: "sort",
          sort: nextSort,
          resultCount,
        },
      });
    }
    setSortOption(nextSort);
  };

  const hasAnyActive = activeFilterCount > 0 || activeChips.length > 0 || Boolean(searchTerm.trim());

  const activeChipStrip =
    activeChips.length > 0 ? (
      <div className="flex flex-wrap items-center gap-1.5">
        {activeChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={chip.onRemove}
            className="group inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-2.5 py-1 text-[11px] font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-primary/10"
          >
            {chip.colorHex && (
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/20"
                style={{ backgroundColor: chip.colorHex }}
              />
            )}
            <span className="text-slate-500 font-normal">{chip.group}:</span>
            <span>{chip.label}</span>
            <X className="h-3 w-3 text-primary/70 transition-transform group-hover:scale-110" />
          </button>
        ))}
        {onReset && activeChips.length > 1 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-rose-600 transition-colors hover:bg-rose-50"
          >
            <RotateCcw className="h-3 w-3" />
            <span>حذف همه</span>
          </button>
        )}
      </div>
    ) : null;

  return (
    <div dir="rtl">
      {/* ---------- Mobile sticky toolbar ---------- */}
      <div className="lg:hidden sticky top-0 z-30 -mx-3 sm:-mx-4 mb-4 border-b border-slate-200/80 bg-white/90 px-3 sm:px-4 py-2.5 backdrop-blur-xl shadow-[0_8px_24px_-18px_rgba(15,23,42,0.35)]">
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 rounded-xl border-slate-200/80 bg-slate-50/90 pr-9 pl-8 text-[13px] focus:bg-white"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/60"
              aria-label="پاک کردن جستجو"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition-all active:scale-95",
                  activeFilterCount > 0
                    ? cn("border-transparent bg-gradient-to-l text-white shadow-sm", accent)
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>فیلترها</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white/25 px-1 text-[10px] tabular-nums">
                    {fa(activeFilterCount)}
                  </span>
                )}
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[88vw] max-w-sm overflow-y-auto bg-slate-50 p-0"
              dir="rtl"
            >
              <div
                className={cn(
                  "sticky top-0 z-10 flex items-center justify-between bg-gradient-to-l px-4 py-3.5 text-white shadow-sm",
                  accent,
                )}
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span className="text-sm font-extrabold">فیلترهای تخصصی</span>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
                  {fa(resultCount)} کالا
                </span>
              </div>
              <div className="space-y-4 p-3.5 pb-28">{sidebar}</div>
              <div className="fixed bottom-0 right-0 left-0 flex gap-2 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-xl">
                {onReset && (
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl border-slate-200 text-xs font-bold"
                    onClick={onReset}
                  >
                    حذف فیلترها
                  </Button>
                )}
                <Button
                  className={cn(
                    "flex-[1.5] rounded-xl bg-gradient-to-l text-xs font-bold text-white shadow-md",
                    accent,
                  )}
                  onClick={() => setFiltersOpen(false)}
                >
                  مشاهده {fa(resultCount)} کالا
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <Sheet open={sortOpen} onOpenChange={setSortOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-bold text-slate-700 active:scale-95"
              >
                <ArrowDownUp className="h-3.5 w-3.5 text-slate-500" />
                <span>
                  {sortOptions.find((s) => s.value === sortOption)?.label ?? "مرتب‌سازی"}
                </span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-3xl p-0" dir="rtl">
              <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-slate-200" />
              <p className="border-b border-slate-100 px-5 py-3.5 text-sm font-extrabold text-slate-900">
                مرتب‌سازی بر اساس
              </p>
              <div className="p-2.5 pb-6">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      handleSortSelect(option.value);
                      setSortOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-4 py-3 text-right text-[13px] font-semibold transition-colors",
                      sortOption === option.value
                        ? "bg-primary/10 text-primary"
                        : "text-slate-600 hover:bg-slate-50",
                    )}
                  >
                    <span>{option.label}</span>
                    {sortOption === option.value && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </button>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <span className="mr-auto text-[11px] font-bold text-slate-500 tabular-nums">
            {fa(resultCount)} کالا
          </span>
        </div>

        {/* Mobile active filter chips horizontal scroll */}
        {activeChips.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 bg-primary/[0.07] px-2.5 py-1 text-[10.5px] font-semibold text-primary"
              >
                {chip.colorHex && (
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: chip.colorHex }}
                  />
                )}
                <span>{chip.label}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---------- Desktop split layout ---------- */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <aside className="hidden lg:block w-[276px] xl:w-[292px] shrink-0">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-3.5 overflow-y-auto pl-1 scrollbar-hide">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <p className="text-sm font-extrabold text-slate-900">فیلترها</p>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white tabular-nums">
                    {fa(activeFilterCount)}
                  </span>
                )}
              </div>
              {onReset && hasAnyActive && (
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setSearchTerm("");
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 transition-colors hover:text-rose-700"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>حذف همه</span>
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-10 rounded-xl border-slate-200/80 bg-white pr-9 pl-8 text-[12px] shadow-sm"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100"
                  aria-label="پاک کردن جستجو"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {sidebar}
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-4">
          {topSlot}

          {/* Desktop Enterprise Sort & Active Chips Header */}
          <div className="hidden lg:flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.06)] backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="ml-1 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <ArrowDownUp className="h-3.5 w-3.5 text-slate-400" />
                  مرتب‌سازی:
                </span>
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSortSelect(option.value)}
                    className={cn(
                      "rounded-xl px-3 py-1.5 text-xs font-semibold transition-all",
                      sortOption === option.value
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 tabular-nums">
                {fa(resultCount)} کالا
              </span>
            </div>

            {activeChipStrip && (
              <div className="border-t border-slate-100 pt-2.5">{activeChipStrip}</div>
            )}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};

export const SidebarBlock: React.FC<{
  title?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, children, className }) => (
  <div
    className={cn(
      "rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-[0_2px_16px_-8px_rgba(15,23,42,0.08)] backdrop-blur-xl",
      className,
    )}
  >
    {title && (
      <p className="mb-3 text-[12.5px] font-extrabold text-slate-800">{title}</p>
    )}
    <div className="space-y-3">{children}</div>
  </div>
);

export const SidebarSelect: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}> = ({ label, value, onChange, options }) => (
  <div className="space-y-1.5">
    <p className="text-[11px] font-bold text-slate-500">{label}</p>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 rounded-xl text-[12px]">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option} className="text-[12px]">
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

export const SidebarSort: React.FC<{
  value: string;
  onChange: (v: string) => void;
}> = ({ value, onChange }) => (
  <div className="space-y-1.5">
    <p className="text-[11px] font-bold text-slate-500">مرتب‌سازی</p>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 rounded-xl text-[12px]">
        <SelectValue placeholder="مرتب‌سازی" />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map((option) => (
          <SelectItem key={option.value} value={option.value} className="text-[12px]">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

export default CategoryShell;
