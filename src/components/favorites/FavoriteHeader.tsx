import React from 'react';
import { Heart, LayoutGrid, LayoutList } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface FavoriteHeaderProps {
  viewType: 'grid' | 'list';
  onViewChange: (view: 'grid' | 'list') => void;
}

const FavoriteHeader: React.FC<FavoriteHeaderProps> = ({ viewType, onViewChange }) => {
  return (
    <div className="bg-gradient-to-l from-rose-500 to-pink-500 text-white p-4 sm:p-5 rounded-xl mb-4 sm:mb-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Heart className="h-5 w-5 text-white fill-current" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold leading-tight truncate">
              محصولات مورد علاقه
            </h1>
            <p className="text-xs sm:text-sm opacity-90 mt-0.5 truncate">
              محصولاتی که پسندیده‌اید
            </p>
          </div>
        </div>
        <ToggleGroup
          type="single"
          value={viewType}
          onValueChange={(value) => {
            if (value) onViewChange(value as 'grid' | 'list');
          }}
          className="bg-white/20 rounded-lg p-0.5 shrink-0"
        >
          <ToggleGroupItem
            value="grid"
            aria-label="نمایش شبکه‌ای"
            className="h-8 w-8 p-0 data-[state=on]:bg-white data-[state=on]:text-primary data-[state=off]:text-white"
          >
            <LayoutGrid className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="list"
            aria-label="نمایش لیستی"
            className="h-8 w-8 p-0 data-[state=on]:bg-white data-[state=on]:text-primary data-[state=off]:text-white"
          >
            <LayoutList className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
};

export default FavoriteHeader;
