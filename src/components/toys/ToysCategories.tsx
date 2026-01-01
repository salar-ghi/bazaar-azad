
import React from 'react';
import { cn } from '@/lib/utils';
import { toysCategories } from '@/data/toys-data';

interface ToysCategoriesProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const ToysCategories: React.FC<ToysCategoriesProps> = ({ activeCategory, onCategoryChange }) => {
  return (
    <div className="mb-8">
      <div className="flex flex-wrap gap-3 justify-center">
        {toysCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={cn(
              "group flex items-center gap-2 px-5 py-3 rounded-2xl font-medium transition-all duration-300 transform hover:scale-105",
              activeCategory === category.id
                ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-purple-500/30"
                : "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-foreground hover:bg-gradient-to-r hover:from-violet-500/10 hover:to-purple-500/10 border border-border/50 hover:border-purple-300/50"
            )}
          >
            <span className="text-xl group-hover:scale-110 transition-transform duration-300">{category.icon}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ToysCategories;
