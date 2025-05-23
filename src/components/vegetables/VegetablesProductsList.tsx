
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';

interface VegetablesProductsListProps {
  products: Product[];
  title: string;
  setSearchTerm?: (term: string) => void;
}

const VegetablesProductsList: React.FC<VegetablesProductsListProps> = ({ products, title, setSearchTerm }) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Badge variant="outline" className="px-3 py-1">
          {products.length} محصول
        </Badge>
      </div>
      
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductGrid key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <Card className="p-10 text-center">
          <p className="text-gray-500 mb-4">هیچ محصولی با این مشخصات یافت نشد</p>
          {setSearchTerm && <Button onClick={() => setSearchTerm('')}>نمایش همه محصولات</Button>}
        </Card>
      )}
    </div>
  );
};

export default VegetablesProductsList;
