
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Search, Filter, ArrowRight } from 'lucide-react';
import ProductGrid from '@/components/supermarket/ProductGrid';

// Sample vegetables and fruits data
const vegetablesProducts = [
  {
    id: 101,
    name: "سیب سرخ",
    category: "vegetables",
    price: 33000,
    discountPrice: 28000,
    discountPercentage: 15,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?q=80&w=1374&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 100
  },
  {
    id: 102,
    name: "موز",
    category: "vegetables",
    price: 48000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1481349518771-20055b2a7b24?q=80&w=1439&auto=format&fit=crop",
    isNew: true,
    isFavorite: false,
    stock: 80
  },
  {
    id: 103,
    name: "پرتقال",
    category: "vegetables",
    price: 29000,
    discountPrice: 25000,
    discountPercentage: 14,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?q=80&w=1335&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 120
  },
  {
    id: 104,
    name: "گوجه فرنگی",
    category: "vegetables",
    price: 18000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?q=80&w=1470&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 150
  },
  {
    id: 105,
    name: "خیار",
    category: "vegetables",
    price: 15000,
    discountPrice: 12000,
    discountPercentage: 20,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?q=80&w=1374&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 200
  },
  {
    id: 106,
    name: "کیوی",
    category: "vegetables",
    price: 52000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1618897996318-5a901fa6ca71?q=80&w=1364&auto=format&fit=crop",
    isNew: true,
    isFavorite: false,
    stock: 75
  },
  {
    id: 107,
    name: "انگور",
    category: "vegetables",
    price: 64000,
    discountPrice: 52000,
    discountPercentage: 19,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?q=80&w=1335&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 60
  },
  {
    id: 108,
    name: "کاهو",
    category: "vegetables",
    price: 22000,
    discountPrice: null,
    discountPercentage: null,
    rating: 4.0,
    image: "https://images.unsplash.com/photo-1622205313162-be1d5712a43f?q=80&w=1374&auto=format&fit=crop",
    isNew: false,
    isFavorite: false,
    stock: 90
  }
];

const VegetablesPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('popularity');
  
  // Filter products based on search term
  const filteredProducts = vegetablesProducts.filter(
    product => product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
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

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center mb-6">
              <Button 
                variant="ghost" 
                className="text-white hover:bg-white/10 mr-2 px-2"
                onClick={() => navigate('/supermarket')}
              >
                <ArrowRight className="h-5 w-5 ml-1" />
                بازگشت به سوپرمارکت
              </Button>
            </div>
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold mb-4">میوه و سبزیجات</h1>
                <p className="text-white/80 max-w-lg">
                  میوه‌ها و سبزیجات تازه روزانه، با بهترین کیفیت و قیمت مناسب، ارسال سریع
                </p>
              </div>
              <div className="relative mt-6 md:mt-0">
                <Input
                  className="w-full md:w-80 bg-white/90 backdrop-blur-sm border-0 placeholder-gray-500 pl-10"
                  placeholder="جستجوی محصول..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Filters Section */}
        <div className="container mx-auto px-4 py-6">
          <Card className="p-4 mb-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-500" />
                <span className="font-medium">مرتب‌سازی:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant={sortOption === 'popularity' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setSortOption('popularity')}
                >
                  محبوب‌ترین
                </Button>
                <Button 
                  variant={sortOption === 'price-asc' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setSortOption('price-asc')}
                >
                  ارزان‌ترین
                </Button>
                <Button 
                  variant={sortOption === 'price-desc' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setSortOption('price-desc')}
                >
                  گران‌ترین
                </Button>
                <Button 
                  variant={sortOption === 'rating' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setSortOption('rating')}
                >
                  بیشترین امتیاز
                </Button>
                <Button 
                  variant={sortOption === 'newest' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setSortOption('newest')}
                >
                  جدیدترین
                </Button>
              </div>
            </div>
          </Card>
        </div>
        
        {/* Products Grid */}
        <div className="container mx-auto px-4 py-6">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">محصولات میوه و سبزیجات</h2>
              <Badge variant="outline" className="px-3 py-1">
                {sortedProducts.length} محصول
              </Badge>
            </div>
            
            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {sortedProducts.map(product => (
                  <ProductGrid key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <Card className="p-10 text-center">
                <p className="text-gray-500 mb-4">هیچ محصولی با این مشخصات یافت نشد</p>
                <Button onClick={() => setSearchTerm('')}>نمایش همه محصولات</Button>
              </Card>
            )}
          </div>
          
          {/* Special Banner */}
          <div className="my-10">
            <div className="relative rounded-xl overflow-hidden h-64 shadow-lg">
              <img 
                src="https://images.unsplash.com/photo-1584559582128-b8be739912e0?q=80&w=1470&auto=format&fit=crop"
                alt="میوه و سبزیجات ارگانیک"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-green-900/70 to-transparent flex items-center">
                <div className="p-8 text-white max-w-md">
                  <h3 className="text-2xl font-bold mb-2">میوه‌های ارگانیک</h3>
                  <p className="mb-4 text-white/90">محصولات ارگانیک با گواهی سلامت، مستقیم از مزرعه</p>
                  <Button className="bg-white text-green-800 hover:bg-white/90">
                    مشاهده محصولات ارگانیک
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Seasonal Products */}
          <div className="my-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">محصولات فصل</h2>
              <Button variant="link" className="text-primary font-medium">
                مشاهده همه
              </Button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {vegetablesProducts.filter(p => p.isNew).map(product => (
                <ProductGrid key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default VegetablesPage;
