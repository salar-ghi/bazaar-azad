import React from "react";
import { PackageSearch, RotateCcw } from "lucide-react";
import type { Product } from "@/types/product";
import type { CategoryAttributeDefinition } from "@/lib/filters/types";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";

interface ElectronicsProductGridProps {
  products: Product[];
  attributeDefs?: CategoryAttributeDefinition[];
  onQuickView?: (product: Product) => void;
  onResetFilters?: () => void;
}

const ElectronicsProductGrid: React.FC<ElectronicsProductGridProps> = ({
  products,
  attributeDefs,
  onQuickView,
  onResetFilters,
}) => {
  if (products.length === 0) {
    return (
      <div
        dir="rtl"
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/80 px-6 py-14 text-center"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <PackageSearch className="h-6 w-6" />
        </div>
        <h3 className="text-sm sm:text-base font-bold text-slate-800">
          محصولی با این فیلترها پیدا نشد
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          فیلترهای انتخاب‌شده را تغییر دهید یا جستجو را پاک کنید تا همه کالاهای موجود نمایش داده شوند.
        </p>
        {onResetFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="mt-4 gap-1.5 rounded-xl text-xs font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            حذف همه فیلترها
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4"
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          mode="catalog"
          attributeDefs={attributeDefs}
          onQuickView={onQuickView}
          showCompare
        />
      ))}
    </div>
  );
};

export default ElectronicsProductGrid;
