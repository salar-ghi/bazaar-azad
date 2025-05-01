
import React from 'react';
import { Product } from '@/types/product';
import FavoriteProductCard from './FavoriteProductCard';
import EmptyFavorites from './EmptyFavorites';

interface FavoriteProductListProps {
  products: Product[];
  searchTerm: string;
  handleToggleFavorite: (product: Product) => void;
  handleToggleCompare: (productId: number) => void;
  selectedProducts: number[];
}

const FavoriteProductList: React.FC<FavoriteProductListProps> = ({
  products,
  searchTerm,
  handleToggleFavorite,
  handleToggleCompare,
  selectedProducts
}) => {
  if (products.length === 0) {
    return <EmptyFavorites searchTerm={searchTerm} />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <FavoriteProductCard
          key={product.id}
          product={product}
          handleToggleFavorite={handleToggleFavorite}
          handleToggleCompare={handleToggleCompare}
          isSelected={selectedProducts.includes(product.id)}
        />
      ))}
    </div>
  );
};

export default FavoriteProductList;
