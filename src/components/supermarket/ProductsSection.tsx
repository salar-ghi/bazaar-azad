
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ProductGrid from '@/components/supermarket/ProductGrid';
import { Product } from '@/types/product';
import { 
  Milk, 
  Beef, 
  Apple, 
  Cookie, 
  Coffee, 
  Candy, 
  Droplets, 
  Croissant, 
  Egg, 
  Package, 
  Snowflake, 
  Sparkles,
  LayoutGrid,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductsSectionProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
  products: Product[];
}

const categoryIcons: Record<string, React.ReactNode> = {
  all: <LayoutGrid className="w-4 h-4" />,
  dairy: <Milk className="w-4 h-4" />,
  protein: <Beef className="w-4 h-4" />,
  vegetables: <Apple className="w-4 h-4" />,
  nuts: <Cookie className="w-4 h-4" />,
  drinks: <Coffee className="w-4 h-4" />,
  snacks: <Candy className="w-4 h-4" />,
  condiments: <Droplets className="w-4 h-4" />,
  bakery: <Croissant className="w-4 h-4" />,
  breakfast: <Egg className="w-4 h-4" />,
  canned: <Package className="w-4 h-4" />,
  frozen: <Snowflake className="w-4 h-4" />,
  hygiene: <Sparkles className="w-4 h-4" />,
};

const categoryNames: Record<string, string> = {
  all: 'همه محصولات',
  dairy: 'لبنیات',
  protein: 'پروتئینی',
  vegetables: 'میوه و سبزیجات',
  nuts: 'آجیل و خشکبار',
  drinks: 'نوشیدنی',
  snacks: 'تنقلات',
  condiments: 'سس و چاشنی',
  bakery: 'نان و شیرینی',
  breakfast: 'صبحانه',
  canned: 'کنسرو',
  frozen: 'منجمدات',
  hygiene: 'بهداشتی',
};

const ProductsSection: React.FC<ProductsSectionProps> = ({ 
  activeCategory, 
  setActiveCategory, 
  sortOption, 
  setSortOption,
  products 
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('masonry');
  
  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-10">
          <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-1 text-sm font-medium mb-4">
            <Sparkles className="w-3 h-3 ml-1 inline" />
            بیش از ۷۰ محصول متنوع
          </Badge>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">
            محصولات <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">سوپرمارکت</span>
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            تازه‌ترین و باکیفیت‌ترین محصولات را با بهترین قیمت از ما بخواهید
          </p>
        </div>
        
        {/* Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter className="w-4 h-4" />
            <span>{products.length} محصول</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white rounded-xl shadow-sm p-1">
              <Button
                variant={viewMode === 'masonry' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('masonry')}
                className="rounded-lg"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-lg"
              >
                <ArrowUpDown className="w-4 h-4" />
              </Button>
            </div>
            
            <select 
              className="border rounded-xl p-2.5 bg-white text-gray-700 text-sm shadow-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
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
        
        {/* Category Tabs */}
        <ScrollArea className="w-full mb-8">
          <div className="flex gap-2 pb-4">
            {Object.entries(categoryNames).map(([key, name]) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300",
                  activeCategory === key
                    ? "bg-gradient-to-r from-primary to-primary/90 text-white shadow-lg shadow-primary/25 scale-105"
                    : "bg-white text-gray-600 hover:bg-gray-100 shadow-sm hover:shadow-md"
                )}
              >
                {categoryIcons[key]}
                <span>{name}</span>
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        
        {/* Products Grid - Pinterest Masonry Style */}
        <div className={cn(
          "gap-4 md:gap-6",
          viewMode === 'masonry' 
            ? "columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 space-y-4 md:space-y-6"
            : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        )}>
          {products.map((product, index) => (
            <div 
              key={product.id} 
              className={cn(
                viewMode === 'masonry' && "break-inside-avoid mb-4 md:mb-6",
                "animate-fade-in"
              )}
              style={{ 
                animationDelay: `${index * 50}ms`,
                animationFillMode: 'both'
              }}
            >
              <ProductGrid product={product} />
            </div>
          ))}
        </div>
        
        {products.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">محصولی یافت نشد</h3>
            <p className="text-gray-500">لطفاً دسته‌بندی دیگری را انتخاب کنید</p>
          </div>
        )}
        
        {/* Load More Button */}
        {products.length > 20 && (
          <div className="text-center mt-12">
            <Button 
              variant="outline" 
              size="lg" 
              className="rounded-full px-8 border-2 hover:bg-primary hover:text-white hover:border-primary transition-all"
            >
              مشاهده محصولات بیشتر
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
