
import React from 'react';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';

interface PerfumeProductsListProps {
  products: Product[];
}

const PerfumeProductsList: React.FC<PerfumeProductsListProps> = ({ products }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map(product => (
        <ProductGrid key={product.id} product={product} />
      ))}
    </div>
  );
};

export default PerfumeProductsList;
