import React, { useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, SlidersHorizontal, ArrowDownUp, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const sortOptions = [
  { value: 'popularity', label: 'محبوب‌ترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
  { value: 'rating', label: 'بالاترین امتیاز' },
  { value: 'newest', label: 'جدیدترین' },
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
  onReset?: () => void;
}

/**
 * Digikala-style category layout:
 *  - desktop: sticky filter rail pinned to the right (RTL start), products fill the rest
 *  - mobile: sticky search bar + filter / sort bottom sheets
 */
const CategoryShell: React.FC<CategoryShellProps> = ({
  sidebar,
  children,
  accent = 'from-primary to-primary',
  searchTerm,
  setSearchTerm,
  searchPlaceholder = 'جستجو در محصولات...',
  sortOption,
  setSortOption,
  resultCount,
  activeFilterCount = 0,
  onReset,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  return (
    <div dir="rtl">
      {/* ---------- mobile sticky toolbar ---------- */}
      <div className="lg:hidden sticky top-0 z-30 -mx-3 md:-mx-4 mb-4 border-b border-black/5 bg-white/85 backdrop-blur-xl px-3 md:px-4 py-2.5 shadow-[0_10px_25px_-20px_rgba(0,0,0,0.6)]">
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 rounded-xl border-black/10 bg-muted/40 pr-9 text-[13px]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-black/5"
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
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-all',
                  activeFilterCount > 0
                    ? cn('border-transparent bg-gradient-to-l text-white shadow-md', accent)
                    : 'border-black/10 bg-white text-foreground/80',
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                فیلترها
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{activeFilterCount}</span>
                )}
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm overflow-y-auto p-0" dir="rtl">
              <div className={cn('sticky top-0 z-10 flex items-center justify-between bg-gradient-to-l px-4 py-3 text-white', accent)}>
                <span className="text-sm font-extrabold">فیلترها</span>
                <span className="text-[11px] opacity-90">{resultCount} محصول</span>
              </div>
              <div className="space-y-4 p-4 pb-28">{sidebar}</div>
              <div className="fixed bottom-0 right-0 left-0 flex gap-2 border-t bg-white/95 p-3 backdrop-blur-xl">
                {onReset && (
                  <Button variant="outline" className="flex-1 rounded-xl" onClick={onReset}>
                    حذف فیلترها
                  </Button>
                )}
                <Button className={cn('flex-1 rounded-xl bg-gradient-to-l text-white', accent)} onClick={() => setFiltersOpen(false)}>
                  نمایش {resultCount} محصول
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <Sheet open={sortOpen} onOpenChange={setSortOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-[12px] font-bold text-foreground/80"
              >
                <ArrowDownUp className="h-3.5 w-3.5" />
                {sortOptions.find((s) => s.value === sortOption)?.label ?? 'مرتب‌سازی'}
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl p-0" dir="rtl">
              <p className="border-b px-4 py-3 text-sm font-extrabold">مرتب‌سازی بر اساس</p>
              <div className="p-2">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setSortOption(option.value);
                      setSortOpen(false);
                    }}
                    className={cn(
                      'w-full rounded-xl px-4 py-3 text-right text-[13px] font-semibold transition-colors',
                      sortOption === option.value ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <span className="mr-auto text-[11px] font-semibold text-muted-foreground">{resultCount} کالا</span>
        </div>
      </div>

      {/* ---------- desktop split layout ---------- */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <aside className="hidden lg:block w-[290px] shrink-0">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-4 overflow-y-auto pl-1 scrollbar-none">
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-extrabold">فیلترها</p>
              {onReset && (
                <button type="button" onClick={onReset} className="text-[11px] font-semibold text-muted-foreground hover:text-foreground">
                  حذف همه
                </button>
              )}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-10 rounded-xl border-black/10 bg-white/80 pr-9 text-[12px] backdrop-blur"
              />
            </div>
            {sidebar}

          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
};

export const SidebarBlock: React.FC<{ title?: string; children: React.ReactNode; className?: string }> = ({
  title,
  children,
  className,
}) => (
  <div className={cn('rounded-2xl border border-black/5 bg-white/80 p-4 shadow-[0_14px_30px_-24px_rgba(0,0,0,0.6)] backdrop-blur-xl', className)}>
    {title && <p className="mb-3 text-[12px] font-extrabold text-foreground/80">{title}</p>}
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
    <p className="text-[11px] font-bold text-muted-foreground">{label}</p>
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

export const SidebarSort: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <div className="space-y-1.5">
    <p className="text-[11px] font-bold text-muted-foreground">مرتب‌سازی</p>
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
