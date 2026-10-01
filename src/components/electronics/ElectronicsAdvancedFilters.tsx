import React from 'react';
import { X, SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

interface FilterSection {
  id: string;
  title: string;
  options: { id: string; label: string; count?: number }[];
}

interface ElectronicsAdvancedFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  minPrice: number;
  maxPrice: number;
  selectedBrands: string[];
  onBrandChange: (brands: string[]) => void;
  selectedSpecs: Record<string, string[]>;
  onSpecChange: (specs: Record<string, string[]>) => void;
  onClearFilters: () => void;
  /** When provided, replaces the built-in filter sections (metadata-driven facets). */
  children?: React.ReactNode;
  hasActive?: boolean;
}

const brandOptions = [
  { id: 'apple', label: 'اپل (Apple)', count: 12 },
  { id: 'samsung', label: 'سامسونگ (Samsung)', count: 18 },
  { id: 'xiaomi', label: 'شیائومی (Xiaomi)', count: 8 },
  { id: 'sony', label: 'سونی (Sony)', count: 6 },
  { id: 'asus', label: 'ایسوس (ASUS)', count: 5 },
  { id: 'lenovo', label: 'لنوو (Lenovo)', count: 4 },
  { id: 'dell', label: 'دل (Dell)', count: 4 },
  { id: 'hp', label: 'اچ‌پی (HP)', count: 3 },
  { id: 'google', label: 'گوگل (Google)', count: 2 },
  { id: 'oneplus', label: 'وان‌پلاس (OnePlus)', count: 2 },
];

const specFilters: FilterSection[] = [
  {
    id: 'storage',
    title: 'حافظه داخلی',
    options: [
      { id: '64', label: '64 گیگابایت' },
      { id: '128', label: '128 گیگابایت' },
      { id: '256', label: '256 گیگابایت' },
      { id: '512', label: '512 گیگابایت' },
      { id: '1024', label: '1 ترابایت' },
    ],
  },
  {
    id: 'ram',
    title: 'رم',
    options: [
      { id: '4', label: '4 گیگابایت' },
      { id: '8', label: '8 گیگابایت' },
      { id: '12', label: '12 گیگابایت' },
      { id: '16', label: '16 گیگابایت' },
      { id: '32', label: '32 گیگابایت' },
    ],
  },
  {
    id: 'screen',
    title: 'نوع نمایشگر',
    options: [
      { id: 'oled', label: 'OLED' },
      { id: 'amoled', label: 'AMOLED' },
      { id: 'lcd', label: 'LCD' },
      { id: 'ips', label: 'IPS' },
      { id: 'retina', label: 'Retina' },
    ],
  },
  {
    id: 'features',
    title: 'ویژگی‌ها',
    options: [
      { id: '5g', label: 'پشتیبانی 5G' },
      { id: 'waterproof', label: 'ضد آب' },
      { id: 'wireless_charging', label: 'شارژ بی‌سیم' },
      { id: 'fast_charging', label: 'شارژ سریع' },
      { id: 'nfc', label: 'NFC' },
    ],
  },
];

const ElectronicsAdvancedFilters = ({
  isOpen,
  onClose,
  priceRange,
  onPriceRangeChange,
  minPrice,
  maxPrice,
  selectedBrands,
  onBrandChange,
  selectedSpecs,
  onSpecChange,
  onClearFilters,
  children,
  hasActive,
}: ElectronicsAdvancedFiltersProps) => {
  const [expandedSections, setExpandedSections] = React.useState<string[]>(['brands', 'price']);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleBrandToggle = (brandId: string) => {
    const newBrands = selectedBrands.includes(brandId)
      ? selectedBrands.filter((b) => b !== brandId)
      : [...selectedBrands, brandId];
    onBrandChange(newBrands);
  };

  const handleSpecToggle = (specId: string, optionId: string) => {
    const currentSpec = selectedSpecs[specId] || [];
    const newSpec = currentSpec.includes(optionId)
      ? currentSpec.filter((o) => o !== optionId)
      : [...currentSpec, optionId];
    onSpecChange({ ...selectedSpecs, [specId]: newSpec });
  };

  const hasActiveFilters =
    selectedBrands.length > 0 ||
    Object.values(selectedSpecs).some((s) => s.length > 0) ||
    priceRange[0] > minPrice ||
    priceRange[1] < maxPrice;

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Filters Panel */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-80 bg-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 lg:relative lg:transform-none lg:shadow-none lg:z-0",
          isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0",
          !isOpen && "lg:block hidden"
        )}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-cyan-500" />
              <h3 className="font-bold text-lg">فیلترهای پیشرفته</h3>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filters Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {children ?? (<>
            {/* Price Range */}
            <Collapsible
              open={expandedSections.includes('price')}
              onOpenChange={() => toggleSection('price')}
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                <span className="font-bold text-slate-900 dark:text-white">محدوده قیمت</span>
                {expandedSections.includes('price') ? (
                  <ChevronUp className="w-5 h-5 text-slate-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-500" />
                )}
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-4 space-y-4">
                <div className="px-2">
                  <Slider
                    value={priceRange}
                    onValueChange={(value) => onPriceRangeChange(value as [number, number])}
                    min={minPrice}
                    max={maxPrice}
                    step={1000000}
                    className="w-full"
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <span className="text-slate-600 dark:text-slate-400">از: </span>
                    <span className="font-bold">{formatPrice(priceRange[0])}</span>
                  </div>
                  <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <span className="text-slate-600 dark:text-slate-400">تا: </span>
                    <span className="font-bold">{formatPrice(priceRange[1])}</span>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Brands */}
            <Collapsible
              open={expandedSections.includes('brands')}
              onOpenChange={() => toggleSection('brands')}
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                <span className="font-bold text-slate-900 dark:text-white">برند</span>
                <div className="flex items-center gap-2">
                  {selectedBrands.length > 0 && (
                    <span className="px-2 py-0.5 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 text-xs rounded-full">
                      {selectedBrands.length}
                    </span>
                  )}
                  {expandedSections.includes('brands') ? (
                    <ChevronUp className="w-5 h-5 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500" />
                  )}
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-4 space-y-2">
                {brandOptions.map((brand) => (
                  <label
                    key={brand.id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedBrands.includes(brand.id)}
                        onCheckedChange={() => handleBrandToggle(brand.id)}
                        className="border-slate-300 dark:border-slate-600"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        {brand.label}
                      </span>
                    </div>
                    {brand.count && (
                      <span className="text-xs text-slate-400">({brand.count})</span>
                    )}
                  </label>
                ))}
              </CollapsibleContent>
            </Collapsible>

            {/* Spec Filters */}
            {specFilters.map((section) => (
              <Collapsible
                key={section.id}
                open={expandedSections.includes(section.id)}
                onOpenChange={() => toggleSection(section.id)}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                  <span className="font-bold text-slate-900 dark:text-white">{section.title}</span>
                  <div className="flex items-center gap-2">
                    {(selectedSpecs[section.id]?.length || 0) > 0 && (
                      <span className="px-2 py-0.5 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 text-xs rounded-full">
                        {selectedSpecs[section.id]?.length}
                      </span>
                    )}
                    {expandedSections.includes(section.id) ? (
                      <ChevronUp className="w-5 h-5 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-500" />
                    )}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-4 space-y-2">
                  {section.options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <Checkbox
                        checked={selectedSpecs[section.id]?.includes(option.id) || false}
                        onCheckedChange={() => handleSpecToggle(section.id, option.id)}
                        className="border-slate-300 dark:border-slate-600"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            ))}
            </>)}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            {(hasActive ?? hasActiveFilters) && (
              <Button
                onClick={onClearFilters}
                variant="outline"
                className="w-full h-12 rounded-xl border-red-200 dark:border-red-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                پاک کردن همه فیلترها
              </Button>
            )}
            <Button
              onClick={onClose}
              className="w-full h-12 rounded-xl bg-gradient-to-l from-cyan-500 to-blue-500 text-white font-bold lg:hidden"
            >
              اعمال فیلترها
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ElectronicsAdvancedFilters;
