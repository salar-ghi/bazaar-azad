
import React from 'react';
import { cn } from '@/lib/utils';

interface BooksCategoriesProps {
  categories: { id: string; name: string; icon: string }[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const BooksCategories: React.FC<BooksCategoriesProps> = ({
  categories,
  activeCategory,
  onCategoryChange,
}) => {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold mb-4 text-foreground">دسته‌بندی‌ها</h2>
      <div className="flex flex-wrap gap-3">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={cn(
              "group relative flex items-center gap-2 px-5 py-3 rounded-2xl font-medium text-sm transition-all duration-300 overflow-hidden",
              activeCategory === category.id
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30"
                : "bg-card hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-orange-500/10 text-foreground border border-border hover:border-amber-500/50"
            )}
          >
            {/* Background glow effect */}
            <div className={cn(
              "absolute inset-0 bg-gradient-to-r from-amber-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
              activeCategory === category.id && "opacity-0"
            )} />
            
            <span className="text-lg relative z-10">{category.icon}</span>
            <span className="relative z-10">{category.name}</span>
            
            {/* Active indicator */}
            {activeCategory === category.id && (
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-white/50 rounded-full" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default BooksCategories;
