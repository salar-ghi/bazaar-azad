
import React from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface VegetablesFiltersProps {
  sortOption: string;
  setSortOption: (option: string) => void;
}

const VegetablesFilters: React.FC<VegetablesFiltersProps> = ({ sortOption, setSortOption }) => {
  return (
    <div className="container mx-auto px-4 py-6">
      <Card className="p-4 mb-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-500" />
            <span className="font-medium">مرتب‌سازی:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={sortOption === 'popularity' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setSortOption('popularity')}
            >
              محبوب‌ترین
            </Button>
            <Button 
              variant={sortOption === 'price-asc' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setSortOption('price-asc')}
            >
              ارزان‌ترین
            </Button>
            <Button 
              variant={sortOption === 'price-desc' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setSortOption('price-desc')}
            >
              گران‌ترین
            </Button>
            <Button 
              variant={sortOption === 'rating' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setSortOption('rating')}
            >
              بیشترین امتیاز
            </Button>
            <Button 
              variant={sortOption === 'newest' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setSortOption('newest')}
            >
              جدیدترین
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VegetablesFilters;
