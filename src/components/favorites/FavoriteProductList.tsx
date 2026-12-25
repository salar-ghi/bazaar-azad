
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
  viewType: 'grid' | 'list';
}

const FavoriteProductList: React.FC<FavoriteProductListProps> = ({
  products,
  searchTerm,
  handleToggleFavorite,
  handleToggleCompare,
  selectedProducts,
  viewType
}) => {
  if (products.length === 0) {
    return <EmptyFavorites searchTerm={searchTerm} />;
  }

  return (
    <div className={
      viewType === 'grid'
        ? "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        : "flex flex-col gap-3 sm:gap-4"
    }>
      {products.map((product) => (
        <FavoriteProductCard
          key={product.id}
          product={product}
          handleToggleFavorite={handleToggleFavorite}
          handleToggleCompare={handleToggleCompare}
          isSelected={selectedProducts.includes(product.id)}
          viewType={viewType}
        />
      ))}
    </div>
  );
};

export default FavoriteProductList;
