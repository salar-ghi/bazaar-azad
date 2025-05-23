
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';

interface NewProductsSectionProps {
  products: Product[];
}

const NewProductsSection: React.FC<NewProductsSectionProps> = ({ products }) => {
  const navigate = useNavigate();
  
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-stretch gap-6">
          {/* Vertical Title */}
          <div className="flex flex-col items-center justify-center bg-gradient-to-b from-green-500 to-green-600 text-white py-6 px-3 rounded-xl min-w-[100px] shadow-lg">
            <h2 className="text-2xl font-bold writing-mode-vertical transform rotate-180 whitespace-nowrap" style={{ writingMode: 'vertical-rl' }}>محصولات جدید</h2>
            <Badge variant="secondary" className="bg-white text-green-600 mt-4 shadow">
              تازه رسیده
            </Badge>
          </div>
          
          {/* Products Grid */}
          <div className="flex-1 overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.slice(0, 4).map(product => (
                <div key={product.id} className="w-full">
                  <ProductGrid product={product} />
                </div>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Button 
                variant="outline" 
                className="px-8 border-green-500 text-green-600 hover:bg-green-50"
                onClick={() => navigate('/category/new')}
              >
                مشاهده همه محصولات جدید
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewProductsSection;
