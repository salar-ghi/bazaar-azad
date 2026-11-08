
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import { sportTypes, sportBrands } from '@/data/sports-data';
import { Product } from '@/types/product';
import { useSportsProducts } from '@/hooks/useLifestyleProducts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useBasketStore } from '@/store/basketStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useToast } from '@/hooks/use-toast';
import { toImageSrc } from '@/lib/base64';
import SportsGoalFilters, { fitnessGoals } from '@/components/sports/SportsGoalFilters';
import SportsWellnessSection from '@/components/sports/SportsWellnessSection';
import FacetSidebar from '@/components/filters/FacetSidebar';
import { useFacetedFilters } from '@/hooks/useFacetedFilters';
import CategoryShell, { SidebarBlock, SidebarSelect, SidebarSort } from '@/components/category/CategoryShell';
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
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const { toast } = useToast();

  const { data: apiData, isLoading } = useSportsProducts();
  const sourceProducts = useMemo(
    () => (apiData?.products?.length ? apiData.products : []),
    [apiData],
  );
  const facets = useFacetedFilters('sports', sourceProducts);

  const filteredAndSortedProducts = useMemo(() => {
    const goalKeywords = fitnessGoals.find((g) => g.id === goal)?.keywords ?? [];

    let filtered = facets.filtered.filter(product => {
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
  }, [searchTerm, selectedBrand, selectedType, sortOption, facets.filtered, goal, place]);

  const handleAddToBasket = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    addToBasket(product, 1);
    toast({
      title: "افزوده شد به سبد خرید",
      description: product.name,
    });
  };

  const resetAllFilters = () => {
    facets.reset();
    setGoal('همه');
    setPlace('همه');
    setSelectedType('همه ورزش‌ها');
    setSelectedBrand('همه برندها');
  };

  const activeFilterCount = [
    goal !== 'همه',
    place !== 'همه',
    selectedType !== 'همه ورزش‌ها',
    selectedBrand !== 'همه برندها',
  ].filter(Boolean).length + facets.activeCount;

  const sidebar = (
    <>
      <FacetSidebar filters={facets} />
      <SidebarBlock title="مرتب‌سازی و دسته‌بندی">
        <SidebarSort value={sortOption} onChange={setSortOption} />
        <SidebarSelect label="نوع ورزش" value={selectedType} onChange={setSelectedType} options={sportTypes} />
      </SidebarBlock>

      <SportsGoalFilters
        sidebar
        goal={goal}
        setGoal={setGoal}
        place={place}
        setPlace={setPlace}
        resultCount={filteredAndSortedProducts.length}
        onReset={resetAllFilters}
      />
    </>
  );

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
        
        <div className="container mx-auto px-4 py-4 md:py-8">
          <CategoryShell
            sidebar={sidebar}
            accent="from-cyan-600 to-blue-600"
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            searchPlaceholder="جستجو در محصولات ورزشی..."
            sortOption={sortOption}
            setSortOption={setSortOption}
            resultCount={filteredAndSortedProducts.length}
            activeFilterCount={activeFilterCount}
            onReset={resetAllFilters}
          >
          <div className="mb-4 flex items-end justify-between">
            <h1 className="text-lg md:text-2xl font-extrabold text-gray-800">
              محصولات ورزشی و سلامت
            </h1>
            <span className="text-[11px] md:text-xs font-semibold text-gray-500">
              {filteredAndSortedProducts.length} کالا
            </span>
          </div>
          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5 mb-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="p-4 border rounded-2xl bg-white space-y-3">
                  <div className="h-44 bg-gray-200 animate-pulse rounded-xl" />
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredAndSortedProducts.length === 0 ? (
            <div className="rounded-2xl border border-blue-100 bg-white/70 p-8 text-center text-sm font-semibold text-gray-600 mb-8">
              در حال حاضر محصول ورزشی ثبت نشده است یا در انتظار درج اطلاعات توسط ادمین است.
            </div>
          ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
            {filteredAndSortedProducts.map((product) => {
              const isDiscount = product.discountPrice && product.discountPrice < product.price;
              return (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-[0_18px_40px_-18px_rgba(8,145,178,0.45)]"
                >
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50">
                    <img
                      src={toImageSrc(product.image)}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute top-2 right-2 flex flex-col items-end gap-1.5">
                      {isDiscount && product.discountPercentage && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                          {product.discountPercentage}٪
                        </span>
                      )}
                      {product.isNew && (
                        <span className="rounded-full border border-cyan-200 bg-white/90 px-2 py-0.5 text-[10px] font-bold text-cyan-700">
                          جدید
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label="افزودن به علاقه‌مندی‌ها"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product); }}
                      className="absolute top-2 left-2 rounded-full border border-slate-100 bg-white/85 p-1.5 shadow-sm backdrop-blur transition hover:scale-105"
                    >
                      <Heart className={`h-3.5 w-3.5 transition-colors ${wishlistItems?.some((i) => i.id === product.id) ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                    </button>

                    <div className="absolute inset-x-2 bottom-2 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <Button
                        onClick={(e) => handleAddToBasket(product, e)}
                        size="sm"
                        className="h-8 w-full rounded-xl bg-slate-900/90 text-[11px] font-bold text-white backdrop-blur hover:bg-slate-900"
                      >
                        <ShoppingCart className="ml-1.5 h-3.5 w-3.5" />
                        افزودن به سبد
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-1.5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-bold uppercase tracking-wide text-cyan-700/80">
                        {product.brand || 'اورجینال'}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {product.rating}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 text-right text-[12px] font-semibold leading-5 text-slate-900 md:text-[13px]">
                      {product.name}
                    </h3>

                    <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-2">
                      <div className="text-right">
                        {isDiscount && (
                          <span className="block text-[10px] text-slate-400 line-through">
                            {product.price.toLocaleString()}
                          </span>
                        )}
                        <span className="text-[13px] font-extrabold text-slate-900 md:text-sm">
                          {(product.discountPrice || product.price).toLocaleString()}
                          <span className="mr-1 text-[10px] font-medium text-slate-500">تومان</span>
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-600">موجود</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          )}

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

          <SportsWellnessSection />
          </CategoryShell>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SportsPage;
