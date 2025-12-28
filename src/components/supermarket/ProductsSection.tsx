
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';

interface ProductsSectionProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
  products: Product[];
}

const ProductsSection: React.FC<ProductsSectionProps> = ({ 
  activeCategory, 
  setActiveCategory, 
  sortOption, 
  setSortOption,
  products 
}) => {
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">محصولات سوپرمارکت</h2>
            <p className="text-gray-500">انتخاب از میان بیش از ۱۰,۰۰۰ کالای متنوع</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <select 
              className="border rounded-md p-2 bg-white text-gray-700 text-sm"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="popularity">محبوب‌ترین</option>
              <option value="price-asc">قیمت: کم به زیاد</option>
              <option value="price-desc">قیمت: زیاد به کم</option>
              <option value="rating">بیشترین امتیاز</option>
              <option value="newest">جدیدترین</option>
            </select>
          </div>
        </div>
        
        <Tabs defaultValue="all" value={activeCategory} onValueChange={setActiveCategory} className="mb-8">
          <TabsList className="mb-6 bg-white p-1 rounded-lg overflow-x-auto flex whitespace-nowrap">
            <TabsTrigger value="all">همه محصولات</TabsTrigger>
            <TabsTrigger value="dairy">لبنیات</TabsTrigger>
            <TabsTrigger value="protein">پروتئینی</TabsTrigger>
            <TabsTrigger value="vegetables">میوه و سبزیجات</TabsTrigger>
            <TabsTrigger value="nuts">آجیل و خشکبار</TabsTrigger>
            <TabsTrigger value="drinks">نوشیدنی</TabsTrigger>
            <TabsTrigger value="snacks">تنقلات</TabsTrigger>
            <TabsTrigger value="condiments">سس و چاشنی</TabsTrigger>
            <TabsTrigger value="bakery">نان و شیرینی</TabsTrigger>
            <TabsTrigger value="breakfast">صبحانه</TabsTrigger>
            <TabsTrigger value="canned">کنسرو</TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeCategory} className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map(product => (
                <div key={product.id} className="w-full">
                  <ProductGrid product={product} />
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default ProductsSection;
