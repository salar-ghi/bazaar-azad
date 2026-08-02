
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import { sportsProducts, sportTypes, sportBrands } from '@/data/sports-data';
import { Product } from '@/types/product';
import { useCategoryData } from '@/hooks/useCategoryData';
import { mapApiProduct } from '@/lib/category-mappers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';
import { toImageSrc } from '@/lib/base64';
import SportsGoalFilters, { fitnessGoals } from '@/components/sports/SportsGoalFilters';
import SportsWellnessSection from '@/components/sports/SportsWellnessSection';
import { 


  Search, 
  Heart, 
  ShoppingCart, 
  Star, 
  Dumbbell,
  Bike,
  Target,
  Award,
  Timer,
  Zap
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SportsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('همه ورزش‌ها');
  const [selectedBrand, setSelectedBrand] = useState('همه برندها');
  const [sortOption, setSortOption] = useState('popularity');
  const [goal, setGoal] = useState('همه');
  const [place, setPlace] = useState('همه');
  const addToBasket = useBasketStore((state) => state.addItem);
  const { toast } = useToast();

  const { data: apiData } = useCategoryData('sports');
  const apiProducts = useMemo(
    () => apiData?.products?.map(mapApiProduct),
    [apiData],
  );
  const sourceProducts = apiProducts ?? sportsProducts;

  const filteredAndSortedProducts = useMemo(() => {
    const goalKeywords = fitnessGoals.find((g) => g.id === goal)?.keywords ?? [];

    let filtered = sourceProducts.filter(product => {
      const haystack = [product.name, product.description, ...Object.values(product.specs ?? {})]
        .join(' ')
        .toLowerCase();
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = selectedBrand === 'همه برندها' || product.brand === selectedBrand;
      const matchesType = selectedType === 'همه ورزش‌ها' || haystack.includes(selectedType.split(' و ')[0].toLowerCase());
      const matchesGoal =
        goal === 'همه' ||
        haystack.includes(goal.toLowerCase()) ||
        goalKeywords.some((k) => haystack.includes(k.toLowerCase()));
      const matchesPlace = place === 'همه' || haystack.includes(place.toLowerCase());

      return matchesSearch && matchesBrand && matchesType && matchesGoal && matchesPlace;
    });

    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'price-asc':
          return (a.discountPrice || a.price) - (b.discountPrice || b.price);
        case 'price-desc':
          return (b.discountPrice || b.price) - (a.discountPrice || a.price);
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return b.id - a.id;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchTerm, selectedBrand, selectedType, sortOption, sourceProducts, goal, place]);

  const handleAddToBasket = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    addToBasket(product, 1);
    toast({
      title: "افزوده شد به سبد خرید",
      description: product.name,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      <SEO title={categorySeo['sports'].title} description={categorySeo['sports'].description} path={categorySeo['sports'].path} keywords={categorySeo['sports'].keywords} />
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Header */}
        <div className="relative bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1920')] bg-cover bg-center opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-cyan-900/60"></div>
          <div className="container mx-auto px-4 py-16 relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <Dumbbell className="h-12 w-12 text-cyan-300" />
              <h1 className="text-4xl md:text-5xl font-bold">لوازم ورزشی</h1>
            </div>
            <p className="text-xl text-cyan-100 max-w-2xl">
              بهترین تجهیزات ورزشی از برندهای معتبر جهان با گارانتی اصالت و ضمانت کیفیت
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <Bike className="h-8 w-8 mx-auto mb-2 text-cyan-300" />
                <p className="text-2xl font-bold">500+</p>
                <p className="text-sm text-cyan-200">محصول ورزشی</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <Award className="h-8 w-8 mx-auto mb-2 text-yellow-300" />
                <p className="text-2xl font-bold">50+</p>
                <p className="text-sm text-cyan-200">برند معتبر</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <Target className="h-8 w-8 mx-auto mb-2 text-red-300" />
                <p className="text-2xl font-bold">100%</p>
                <p className="text-sm text-cyan-200">گارانتی اصالت</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                <Timer className="h-8 w-8 mx-auto mb-2 text-green-300" />
                <p className="text-2xl font-bold">24h</p>
                <p className="text-sm text-cyan-200">ارسال سریع</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-8">
          {/* Filters */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  placeholder="جستجو در محصولات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 border-gray-200 focus:border-cyan-500 focus:ring-cyan-500"
                />
              </div>
              
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="نوع ورزش" />
                </SelectTrigger>
                <SelectContent>
                  {sportTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="برند" />
                </SelectTrigger>
                <SelectContent>
                  {sportBrands.map(brand => (
                    <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={sortOption} onValueChange={setSortOption}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="مرتب‌سازی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">محبوب‌ترین</SelectItem>
                  <SelectItem value="price-asc">ارزان‌ترین</SelectItem>
                  <SelectItem value="price-desc">گران‌ترین</SelectItem>
                  <SelectItem value="rating">بالاترین امتیاز</SelectItem>
                  <SelectItem value="newest">جدیدترین</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <SportsGoalFilters
            goal={goal}
            setGoal={setGoal}
            place={place}
            setPlace={setPlace}
            resultCount={filteredAndSortedProducts.length}
            onReset={() => { setGoal('همه'); setPlace('همه'); }}
          />

          {/* Promo Banner */}
          <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-32 -translate-y-32"></div>
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/10 rounded-full translate-x-24 translate-y-24"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-6 w-6 text-yellow-300" />
                  <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-bold">فروش ویژه</span>
                </div>
                <h3 className="text-3xl font-bold mb-2">تا 40% تخفیف تجهیزات فیتنس</h3>
                <p className="text-lg opacity-90">فقط تا پایان هفته</p>
              </div>
              <Button className="bg-white text-red-600 hover:bg-gray-100 font-bold px-8 py-3 rounded-xl">
                مشاهده تخفیف‌ها
              </Button>
            </div>
          </div>
          
          {/* Products Count */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              محصولات ورزشی ({filteredAndSortedProducts.length})
            </h2>
          </div>
          
          {/* Products Grid - Pinterest Style */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredAndSortedProducts.map((product) => (
              <Link 
                key={product.id} 
                to={`/product/${product.id}`}
                className="group"
              >
                <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
                  <div className="relative aspect-square overflow-hidden">
                    <img 
                      src={toImageSrc(product.image)} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    
                    {/* Badges */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2">
                      {product.isNew && (
                        <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-3 py-1">
                          جدید
                        </Badge>
                      )}
                      {product.discountPercentage && (
                        <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 px-3 py-1">
                          {product.discountPercentage}%
                        </Badge>
                      )}
                    </div>
                    
                    {/* Favorite Button */}
                    <button className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-50 hover:scale-110">
                      <Heart className="h-5 w-5 text-gray-600 hover:text-red-500" />
                    </button>
                    
                    {/* Quick Add Overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <Button 
                        onClick={(e) => handleAddToBasket(product, e)}
                        className="w-full bg-white text-gray-900 hover:bg-cyan-500 hover:text-white transition-colors font-medium"
                      >
                        <ShoppingCart className="h-4 w-4 ml-2" />
                        افزودن به سبد
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    {/* Brand */}
                    <span className="text-xs text-cyan-600 font-medium">{product.brand}</span>
                    
                    {/* Name */}
                    <h3 className="font-semibold text-gray-800 mt-1 line-clamp-2 text-sm leading-relaxed">
                      {product.name}
                    </h3>
                    
                    {/* Rating */}
                    <div className="flex items-center gap-1 mt-2">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium text-gray-700">{product.rating}</span>
                    </div>
                    
                    {/* Price */}
                    <div className="mt-3 flex items-end justify-between">
                      <div>
                        {product.discountPrice ? (
                          <>
                            <span className="text-xs text-gray-400 line-through block">
                              {product.price.toLocaleString()}
                            </span>
                            <span className="text-lg font-bold text-cyan-600">
                              {product.discountPrice.toLocaleString()}
                            </span>
                          </>
                        ) : (
                          <span className="text-lg font-bold text-gray-800">
                            {product.price.toLocaleString()}
                          </span>
                        )}
                        <span className="text-xs text-gray-500 mr-1">تومان</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <SportsWellnessSection />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SportsPage;
