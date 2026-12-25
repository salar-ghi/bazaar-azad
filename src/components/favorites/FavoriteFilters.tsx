
import React from 'react';
import { Search, SortAsc, SortDesc } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface FavoriteFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  sortOrder: 'price-asc' | 'price-desc';
  setSortOrder: (order: 'price-asc' | 'price-desc') => void;
  selectedProducts: number[];
  compareUrl: string;
}

const FavoriteFilters: React.FC<FavoriteFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  sortOrder,
  setSortOrder,
  selectedProducts,
  compareUrl
}) => {
  return (
    <Card className="mb-4 sm:mb-5">
      <CardContent className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="relative flex-grow max-w-sm">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو در محصولات مورد علاقه..."
              className="h-9 pl-9 text-xs sm:text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'price-asc' ? 'price-desc' : 'price-asc')}
              className="h-9 px-3.5 text-xs sm:text-sm gap-1.5"
            >
              {sortOrder === 'price-asc' ? (
                <>
                  <SortAsc className="h-4 w-4" />
                  <span>قیمت: صعودی</span>
                </>
              ) : (
                <>
                  <SortDesc className="h-4 w-4" />
                  <span>قیمت: نزولی</span>
                </>
              )}
            </Button>
            {selectedProducts.length > 1 && (
              <Button size="sm" className="h-9 px-3.5 text-xs sm:text-sm" asChild>
                <Link to={compareUrl} className="gap-1.5">
                  <Search className="h-4 w-4" />
                  <span>مقایسه ({selectedProducts.length})</span>
                </Link>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FavoriteFilters;
