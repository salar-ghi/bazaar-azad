import React from "react";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface ElectronicsCategoriesProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

const ElectronicsCategories: React.FC<ElectronicsCategoriesProps> = ({
  categories,
  activeCategory,
  onCategoryChange,
}) => {
  return (
    <div dir="rtl" className="relative">
      <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-hide">
        {categories.map((category) => {
          const active = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(category.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-[13px] font-bold transition-all duration-200 whitespace-nowrap active:scale-95",
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200/80 bg-white text-slate-700 hover:border-primary/40 hover:text-primary hover:shadow-xs",
              )}
            >
              <span className="text-base leading-none">{category.icon}</span>
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ElectronicsCategories;
