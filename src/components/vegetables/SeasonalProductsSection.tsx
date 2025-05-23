
import React from 'react';
import { Button } from '@/components/ui/button';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';

interface SeasonalProductsSectionProps {
  products: Product[];
}

const SeasonalProductsSection: React.FC<SeasonalProductsSectionProps> = ({ products }) => {
  return (
    <div className="my-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">محصولات فصل</h2>
        <Button variant="link" className="text-primary font-medium">
          مشاهده همه
        </Button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductGrid key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default SeasonalProductsSection;
