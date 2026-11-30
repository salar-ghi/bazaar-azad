import React from "react";
import type { Product } from "@/types/product";
import type { CategoryAttributeDefinition } from "@/lib/filters/types";
import ProductCard from "@/components/product/ProductCard";

interface CoffeeProductsListProps {
  products: Product[];
  attributeDefs?: CategoryAttributeDefinition[];
  onQuickView?: (product: Product) => void;
}

const CoffeeProductsList: React.FC<CoffeeProductsListProps> = ({
  products,
  attributeDefs,
  onQuickView,
}) => {
  return (
    <div
      dir="rtl"
      className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4"
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          mode="catalog"
          attributeDefs={attributeDefs}
          onQuickView={onQuickView}
          showCompare
        />
      ))}
    </div>
  );
};

export default CoffeeProductsList;
