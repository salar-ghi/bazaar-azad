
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
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div className="relative flex-grow max-w-sm">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو در محصولات مورد علاقه..."
              className="pl-10"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setSortOrder(sortOrder === 'price-asc' ? 'price-desc' : 'price-asc')}
              className="gap-2"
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
              <Button asChild>
                <Link to={compareUrl} className="gap-2">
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
