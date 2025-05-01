
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Product } from '@/types/product';
import CompareProductHeader from './CompareProductHeader';
import CompareTable from './CompareTable';

interface CompareContentProps {
  comparableProducts: Product[];
  handleToggleFavorite: (productId: number) => void;
}

const CompareContent: React.FC<CompareContentProps> = ({ 
  comparableProducts, 
  handleToggleFavorite 
}) => {
  return (
    <>
      <div className="mb-6">
        <Link to="/" className="flex items-center text-gray-500 hover:text-primary">
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>بازگشت به صفحه اصلی</span>
        </Link>
      </div>
      
      <h1 className="text-2xl font-bold mb-8 text-center">مقایسه محصولات</h1>
      
      <div className="bg-white rounded-lg shadow-sm overflow-auto">
        <div className="sticky top-0 z-10 bg-white p-4 border-b grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {comparableProducts.map((product) => (
            <CompareProductHeader 
              key={product.id} 
              product={product} 
              handleToggleFavorite={handleToggleFavorite} 
            />
          ))}
        </div>
        
        <CompareTable products={comparableProducts} />
      </div>
    </>
  );
};

export default CompareContent;
