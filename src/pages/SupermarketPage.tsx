
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import SupermarketBanner from '@/components/supermarket/SupermarketBanner';
import SupermarketCategories from '@/components/supermarket/SupermarketCategories';
import ProductGrid from '@/components/supermarket/ProductGrid';
import PromotionSection from '@/components/supermarket/PromotionSection';
import { groceryProducts } from '@/data/supermarket-data';

const SupermarketPage = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('popularity');

  // Filter products based on active category
  const filteredProducts = activeCategory === 'all' 
    ? groceryProducts 
    : groceryProducts.filter(product => product.category === activeCategory);

  // Sort products based on sort option
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      default: // popularity (default)
        return 0;
    }
  });
  
  // Get featured products for special sections
  const discountedProducts = groceryProducts.filter(p => p.discountPrice !== null);
  const newProducts = groceryProducts.filter(p => p.isNew);
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Banner */}
        <section className="relative">
          <SupermarketBanner />
        </section>
        
        {/* Categories Section */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <SupermarketCategories 
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
            />
          </div>
        </section>
        
        {/* Special Offers Carousel */}
        <section className="py-6 bg-gradient-to-r from-green-50 to-emerald-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-gray-800">تخفیف‌های ویژه</h2>
                <Badge variant="secondary" className="bg-red-100 text-red-600 hover:bg-red-200">
                  تا ۵۰٪ تخفیف
                </Badge>
              </div>
              <Button 
                variant="link" 
                className="text-primary font-medium"
                onClick={() => navigate('/category/discounted')}
              >
                مشاهده همه
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {discountedProducts.slice(0, 4).map(product => (
                <div key={product.id} className="w-full">
                  <ProductGrid product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Promotional Banner */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <PromotionSection />
          </div>
        </section>
        
        {/* Main Products */}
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
                <TabsTrigger value="nuts">آجیل و خشکبار</TabsTrigger>
                <TabsTrigger value="drinks">نوشیدنی</TabsTrigger>
                <TabsTrigger value="snacks">تنقلات</TabsTrigger>
                <TabsTrigger value="condiments">سس و چاشنی</TabsTrigger>
              </TabsList>
              
              <TabsContent value={activeCategory} className="mt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {sortedProducts.map(product => (
                    <div key={product.id} className="w-full">
                      <ProductGrid product={product} />
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>
        
        {/* Second Promotional Banner */}
        <section className="py-8 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8 bg-white rounded-xl shadow-md p-6 md:p-10 overflow-hidden">
              <div className="md:w-1/2 space-y-4 text-center md:text-right">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">ارسال رایگان اولین سفارش</h2>
                <p className="text-gray-600">تحویل سریع و رایگان برای اولین خرید شما</p>
                <Button size="lg" className="px-8">استفاده از کد تخفیف</Button>
              </div>
              <div className="md:w-1/2">
                <img 
                  src="https://images.unsplash.com/photo-1579113800032-c38bd7635818?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
                  alt="تحویل رایگان" 
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            </div>
          </div>
        </section>
        
        {/* New Products Section */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-gray-800">محصولات جدید</h2>
                <Badge variant="secondary" className="bg-green-100 text-green-600 hover:bg-green-200">
                  تازه رسیده
                </Badge>
              </div>
              <Button 
                variant="link" 
                className="text-primary font-medium"
                onClick={() => navigate('/category/new')}
              >
                مشاهده همه
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newProducts.slice(0, 4).map(product => (
                <div key={product.id} className="w-full">
                  <ProductGrid product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default SupermarketPage;
