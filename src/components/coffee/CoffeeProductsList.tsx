
import React from 'react';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';

interface CoffeeProductsListProps {
  products: Product[];
}

const CoffeeProductsList: React.FC<CoffeeProductsListProps> = ({ products }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map(product => (
        <ProductGrid key={product.id} product={product} />
      ))}
    </div>
  );
};

export default CoffeeProductsList;
