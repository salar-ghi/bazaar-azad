
import React from 'react';
import { Heart, LayoutGrid, LayoutList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface FavoriteHeaderProps {
  viewType: 'grid' | 'list';
  onViewChange: (view: 'grid' | 'list') => void;
}

const FavoriteHeader: React.FC<FavoriteHeaderProps> = ({ viewType, onViewChange }) => {
  return (
    <div className="bg-gradient-to-r from-red-500/90 to-pink-500/80 text-white p-6 rounded-xl mb-6">
      <div className="flex flex-col md:flex-row justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">محصولات مورد علاقه</h1>
          <p className="opacity-90">محصولاتی که پسندیده‌اید</p>
        </div>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <ToggleGroup 
            type="single" 
            value={viewType}
            onValueChange={(value) => {
              if (value) onViewChange(value as 'grid' | 'list');
            }}
            className="bg-white/20 rounded-lg p-1"
          >
            <ToggleGroupItem 
              value="grid" 
              aria-label="نمایش شبکه‌ای"
              className="data-[state=on]:bg-white data-[state=on]:text-primary data-[state=off]:text-white"
            >
              <LayoutGrid className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem 
              value="list" 
              aria-label="نمایش لیستی"
              className="data-[state=on]:bg-white data-[state=on]:text-primary data-[state=off]:text-white"
            >
              <LayoutList className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
          <Heart className="h-12 w-12 opacity-80" />
        </div>
      </div>
    </div>
  );
};

export default FavoriteHeader;
