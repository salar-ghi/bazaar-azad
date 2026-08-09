
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Truck, Shield, RotateCcw, Gift, Zap, Star, 
  Heart, Share2, ChevronLeft, Check, ThumbsUp, 
  ThumbsDown, Award, MessageCircle, Eye, TrendingUp,
  Package, Clock, Sparkles, UserCheck, BookOpen
} from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import ProductReviews from '@/components/product/ProductReviews';
import ProductSpecifications from '@/components/product/ProductSpecifications';
import ProductImageSection from '@/components/product/ProductImageSection';
import ProductPurchaseBox from '@/components/product/ProductPurchaseBox';
import ProductRecommendations from '@/components/product/ProductRecommendations';
import SEO from '@/components/seo/SEO';
import {
  buildProductDescription,
  buildProductJsonLd,
  buildBreadcrumbJsonLd,
  buildProductKeywords,
} from '@/lib/product-seo';
import { allProducts } from '@/data/mock-data';
import { useReviewStore } from '@/store/reviewStore';
import { useBrowsingHistoryStore } from '@/store/browsingHistoryStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useProductData } from '@/hooks/useProductData';
import { useAllProducts, useSimilarProducts } from '@/hooks/useProductCatalog';

const categoryNameMap: Record<string, string> = {
  'electronics': 'کالای دیجیتال',
  'fashion': 'مد و پوشاک',
  'home': 'خانه و آشپزخانه',
  'beauty': 'آرایشی و بهداشتی',
  'sports': 'ورزشی',
  'toys': 'اسباب‌بازی',
  'books': 'کتاب و لوازم التحریر',
  'grocery': 'سوپرمارکت',
  'coffee': 'قهوه و کافی',
};

// Expert review data for products
const getExpertReview = (productId: number) => {
  const reviews: Record<number, {
    expert: string;
    title: string;
    verdict: string;
    score: number;
    pros: string[];
    cons: string[];
    summary: string;
  }> = {
    1: {
      expert: "علی محمدی",
      title: "کارشناس صوت و تصویر",
      verdict: "انتخاب برتر",
      score: 9.2,
      pros: ["کیفیت صدای عالی", "حذف نویز فعال قوی", "طراحی ارگونومیک", "عمر باتری مناسب"],
      cons: ["قیمت بالا", "اتصال گاهی قطع می‌شود"],
      summary: "Galaxy Buds Pro یکی از بهترین هدفون‌های بی‌سیم بازار است که با کیفیت صدای استثنایی و قابلیت‌های پیشرفته، تجربه‌ای فوق‌العاده ارائه می‌دهد."
    },
    301: {
      expert: "مهدی رضایی",
      title: "باریستا حرفه‌ای",
      verdict: "پیشنهاد ویژه",
      score: 9.5,
      pros: ["عطر بی‌نظیر", "100% عربیکا", "برشته‌کاری حرفه‌ای", "بسته‌بندی مناسب"],
      cons: ["موجودی محدود"],
      summary: "این قهوه اسپرسو ایتالیایی با کیفیت استثنایی، انتخاب مناسبی برای دوستداران قهوه حرفه‌ای است."
    },
    401: {
      expert: "رضا کریمی",
      title: "دوچرخه‌سوار حرفه‌ای",
      verdict: "بهترین در رده",
      score: 9.8,
      pros: ["بدنه کربن سبک", "دنده‌های روان", "ترمز قدرتمند", "طراحی آیرودینامیک"],
      cons: ["قیمت بالا", "نیاز به نگهداری تخصصی"],
      summary: "دوچرخه Giant XTC Advanced یک شاهکار مهندسی است که برای دوچرخه‌سواران جدی طراحی شده."
    }
  };
  
  return reviews[productId] || {
    expert: "تیم کارشناسان",
    title: "کارشناس محصول",
    verdict: "محصول با کیفیت",
    score: 8.5,
    pros: ["کیفیت مناسب", "قیمت رقابتی", "گارانتی معتبر"],
    cons: ["موجودی محدود"],
    summary: "این محصول با توجه به کیفیت و قیمت، انتخاب مناسبی برای خریداران است."
  };
};

const ProductDetails = () => {
  const { id } = useParams();
  const allReviews = useReviewStore(state => state.reviews);
  const { addToHistory } = useBrowsingHistoryStore();
  const wishlistItems = useWishlistStore(state => state.items);
  const toggleWishlist = useWishlistStore(state => state.toggleItem);

  // Fetch live product from backend; fall back to local mock if unavailable.
  const { data: fullData } = useProductData(id);
  const mockProduct = allProducts.find(p => p.id === Number(id));
  const product = fullData?.product ?? mockProduct;

  // Whole catalog + category peers straight from the backend for the
  // recommendation engine and the "similar products" carousel.
  const { data: apiCatalog } = useAllProducts();
  const { data: apiSimilar } = useSimilarProducts(
    product?.categoryId,
    product?.id,
  );

  // Scroll to top whenever navigating to a new product so users land on
  // the gallery, not on the bottom of the previous page.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [id]);

  // Track browsing history when product is viewed
  useEffect(() => {
    if (product) {
      addToHistory(product);
    }
  }, [product, addToHistory]);
  
  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center p-8">
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <Package className="h-12 w-12 text-gray-400" />
        </div>
        <h1 className="text-2xl font-bold mb-4 text-gray-800">محصول یافت نشد</h1>
        <p className="text-gray-600 mb-6">متأسفانه محصول مورد نظر شما یافت نشد.</p>
        <Link to="/" className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors">
          <ChevronLeft className="h-5 w-5" />
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );

  const categoryName = categoryNameMap[product.category] || product.category;
  const reviews = allReviews[product.id] || [];
  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length 
    : 0;
  const expertReview = getExpertReview(product.id);

  const isLiked = wishlistItems.some(i => i.id === product.id);
  const handleToggleWishlist = () => toggleWishlist(product);
  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignored */
    }
  };

  // Key features prefer real backend specifications over mock `specs`.
  const keyFeatures: [string, string][] = Object.entries(
    product.specifications && Object.keys(product.specifications).length > 0
      ? product.specifications
      : (product.specs ?? {}),
  )
    .map(([k, v]) => [k, String(v)] as [string, string])
    .filter(([, v]) => v.trim() !== '')
    .slice(0, 4);
  
  
  // Rating distribution (mock data)
  const ratingDistribution = [
    { stars: 5, percentage: 68 },
    { stars: 4, percentage: 20 },
    { stars: 3, percentage: 8 },
    { stars: 2, percentage: 3 },
    { stars: 1, percentage: 1 },
  ];
  
  const seoDescription = buildProductDescription(product);
  const productSchema = buildProductJsonLd(product);
  const breadcrumbSchema = buildBreadcrumbJsonLd(product);
  const seoKeywords = buildProductKeywords(product);
  const seoTitle = `خرید ${product.name}${product.brand ? ` ${product.brand}` : ''} | قیمت و مشخصات`;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-gray-50" dir="rtl">
      <SEO
        title={seoTitle}
        description={seoDescription}
        path={`/product/${product.id}`}
        image={product.image}
        type="product"
        keywords={seoKeywords}
        jsonLd={[productSchema, breadcrumbSchema]}
      />
      <Navbar />


      <main className="flex-grow" dir="rtl">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 py-4 text-sm overflow-x-auto">
            <Link to="/" className="text-gray-500 hover:text-primary transition-colors whitespace-nowrap">خانه</Link>
            <ChevronLeft className="h-4 w-4 text-gray-300 rotate-180" />
            <Link to={`/category/${product.category}`} className="text-gray-500 hover:text-primary transition-colors whitespace-nowrap">{categoryName}</Link>
            <ChevronLeft className="h-4 w-4 text-gray-300 rotate-180" />
            <span className="text-gray-900 font-medium truncate">{product.name}</span>
          </div>

          {/* Main Product Section - Pinterest Style Card */}
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 border border-gray-100">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Image Section */}
              <div className="lg:col-span-5 relative">
                <ProductImageSection product={product} />
                
                {/* Floating Actions */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                  <button
                    aria-label="افزودن به علاقه‌مندی"
                    onClick={handleToggleWishlist}
                    className={`p-3 rounded-full backdrop-blur-sm transition-all duration-300 ${
                      isLiked ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    aria-label="اشتراک‌گذاری"
                    onClick={handleShare}
                    className="p-3 rounded-full bg-white/90 backdrop-blur-sm text-gray-600 hover:bg-blue-50 hover:text-blue-500 transition-all duration-300"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
                
                {/* Badges */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                  {product.isNew && (
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-4 py-1.5 text-sm">
                      <Sparkles className="h-4 w-4 ml-1" />
                      جدید
                    </Badge>
                  )}
                  {product.discountPercentage && (
                    <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 px-4 py-1.5 text-sm">
                      {product.discountPercentage}% تخفیف
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Info Section */}
              <div className="lg:col-span-4 p-5 md:p-8 border-t lg:border-t-0 lg:border-l border-gray-100">
                {/* Category & Brand */}
                <div className="flex items-center gap-3 mb-4">
                  <Link to={`/category/${product.category}`} className="text-sm text-primary font-medium hover:underline">
                    {categoryName}
                  </Link>
                  {product.brand && (
                    <>
                      <span className="text-gray-300">|</span>
                      <span className="text-sm text-gray-600">{product.brand}</span>
                    </>
                  )}
                </div>
                
                {/* Product Name */}
                <h1 className="text-2xl font-bold text-gray-900 leading-relaxed mb-4">
                  {product.name}
                </h1>
                
                {/* Rating Summary */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className={`h-5 w-5 ${star <= Math.round(averageRating || product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} 
                      />
                    ))}
                  </div>
                  <span className="text-lg font-bold text-gray-800">{(averageRating || product.rating).toFixed(1)}</span>
                  <span className="text-sm text-gray-500">({reviews.length} دیدگاه)</span>
                </div>
                
                {/* Expert Score Badge */}
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 mb-6 border border-amber-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <Award className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">امتیاز کارشناس</p>
                        <p className="font-bold text-amber-700">{expertReview.verdict}</p>
                      </div>
                    </div>
                    <div className="text-3xl font-black text-amber-600">
                      {expertReview.score}
                      <span className="text-lg text-amber-400">/10</span>
                    </div>
                  </div>
                </div>
                
                {/* Key Features */}
                {keyFeatures.length > 0 && (
                  <div className="space-y-3 mb-6">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                      <Check className="h-5 w-5 text-green-500" />
                      ویژگی‌های کلیدی
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      {keyFeatures.map(([key, value]) => (
                        <div key={key} className="flex items-start gap-2 text-sm">
                          <div className="w-2 h-2 bg-primary rounded-full mt-1.5 shrink-0"></div>
                          <span className="text-gray-600">{key}:</span>
                          <span className="font-medium text-gray-800">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <Eye className="h-5 w-5 mx-auto text-gray-400 mb-1" />
                    <p className="text-xs text-gray-500">بازدید</p>
                    <p className="font-bold text-gray-800">{Math.floor(Math.random() * 5000) + 1000}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <TrendingUp className="h-5 w-5 mx-auto text-green-500 mb-1" />
                    <p className="text-xs text-gray-500">فروش ماه</p>
                    <p className="font-bold text-gray-800">{Math.floor(Math.random() * 500) + 50}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <MessageCircle className="h-5 w-5 mx-auto text-blue-500 mb-1" />
                    <p className="text-xs text-gray-500">سوال</p>
                    <p className="font-bold text-gray-800">{Math.floor(Math.random() * 100) + 10}</p>
                  </div>
                </div>
              </div>
              
              {/* Purchase Box */}
              <div className="lg:col-span-3 bg-gradient-to-br from-gray-50 to-white p-4 md:p-6 border-t lg:border-t-0 lg:border-l border-gray-100">
                <ProductPurchaseBox product={product} />
              </div>
            </div>
          </div>

          {/* Trust Badges - Pinterest Style */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-3">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">ارسال سریع</h4>
              <p className="text-sm text-gray-500">تحویل در کمتر از 24 ساعت</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mb-3">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">گارانتی اصالت</h4>
              <p className="text-sm text-gray-500">ضمانت اصل بودن کالا</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center mb-3">
                <RotateCcw className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">ضمانت بازگشت</h4>
              <p className="text-sm text-gray-500">7 روز ضمانت بازگشت</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-3">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">پشتیبانی 24/7</h4>
              <p className="text-sm text-gray-500">پاسخگویی شبانه‌روزی</p>
            </div>
          </div>
          
          {/* Product Details Tabs - Pinterest Card Style */}
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 border border-gray-100">
            <Tabs defaultValue="expert" className="w-full" dir='rtl'>
              <TabsList className="w-full justify-start border-b border-gray-100 bg-gray-50/50 p-2 gap-2 overflow-x-auto flex-nowrap">
                <TabsTrigger value="expert" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-xl px-6 py-3 gap-2">
                  <Award className="h-4 w-4" />
                  بررسی تخصصی
                </TabsTrigger>
                <TabsTrigger value="specs" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-xl px-6 py-3 gap-2">
                  <BookOpen className="h-4 w-4" />
                  مشخصات فنی
                </TabsTrigger>
                <TabsTrigger value="reviews" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-xl px-6 py-3 gap-2">
                  <MessageCircle className="h-4 w-4" />
                  دیدگاه‌ها ({reviews.length})
                </TabsTrigger>
              </TabsList>
              
              {/* Expert Review Tab */}
              <TabsContent value="expert" className="p-4 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Expert Profile */}
                  <div className="lg:col-span-1">
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 text-center border border-amber-100">
                      <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <UserCheck className="h-10 w-10 text-white" />
                      </div>
                      <h4 className="font-bold text-gray-800 text-lg">{expertReview.expert}</h4>
                      <p className="text-sm text-gray-600 mb-4">{expertReview.title}</p>
                      
                      <div className="bg-white rounded-xl p-4 mb-4">
                        <p className="text-sm text-gray-500 mb-1">امتیاز نهایی</p>
                        <div className="text-4xl font-black bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                          {expertReview.score}
                        </div>
                        <p className="text-sm text-amber-600 font-medium mt-1">{expertReview.verdict}</p>
                      </div>
                      
                      {/* Score Breakdown */}
                      <div className="space-y-2 text-right">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{(expertReview.score * 0.9).toFixed(1)}</span>
                          <span className="text-gray-600">کیفیت ساخت</span>
                        </div>
                        <Progress value={expertReview.score * 9} className="h-2" />
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{(expertReview.score * 0.95).toFixed(1)}</span>
                          <span className="text-gray-600">ارزش خرید</span>
                        </div>
                        <Progress value={expertReview.score * 9.5} className="h-2" />
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{(expertReview.score * 0.85).toFixed(1)}</span>
                          <span className="text-gray-600">عملکرد</span>
                        </div>
                        <Progress value={expertReview.score * 8.5} className="h-2" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Expert Analysis */}
                  <div className="lg:col-span-2 space-y-6" dir='rtl'>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">خلاصه بررسی</h3>
                      <p className="text-gray-600 leading-relaxed text-lg">
                        {expertReview.summary}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Pros */}
                      <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                        <h4 className="font-bold text-green-800 mb-4 flex items-center gap-2">
                          <ThumbsUp className="h-5 w-5" />
                          نقاط قوت
                        </h4>
                        <ul className="space-y-3">
                          {expertReview.pros.map((pro, index) => (
                            <li key={index} className="flex items-center gap-3 text-green-700">
                              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                                <Check className="h-4 w-4 text-white" />
                              </div>
                              <span>{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Cons */}
                      <div className="bg-red-50 rounded-2xl p-6 border border-red-100">
                        <h4 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                          <ThumbsDown className="h-5 w-5" />
                          نقاط ضعف
                        </h4>
                        <ul className="space-y-3">
                          {expertReview.cons.map((con, index) => (
                            <li key={index} className="flex items-center gap-3 text-red-700">
                              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-white text-sm">×</span>
                              </div>
                              <span>{con}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    {/* Detailed Review */}
                    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                      <h4 className="font-bold text-gray-800 mb-4">بررسی تفصیلی</h4>
                      <div className="prose max-w-none text-gray-600 leading-relaxed">
                        <p className="mb-4">
                          این محصول با توجه به ویژگی‌های منحصربه‌فرد و کیفیت ساخت بالا، یکی از بهترین انتخاب‌ها در رده خود محسوب می‌شود. طراحی مدرن و استفاده از مواد با کیفیت، تجربه کاربری فوق‌العاده‌ای را فراهم می‌کند.
                        </p>
                        <p>
                          در مقایسه با محصولات مشابه در بازار، این محصول از نظر عملکرد و دوام در سطح بالاتری قرار دارد. با توجه به قیمت و امکاناتی که ارائه می‌دهد، ارزش خرید بالایی دارد و به تمام کاربران توصیه می‌شود.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              {/* Specifications Tab */}
              <TabsContent value="specs" className="p-4 md:p-8">
                <ProductSpecifications product={product} />
              </TabsContent>

              {/* Reviews Tab */}
              <TabsContent value="reviews" className="p-4 md:p-8">

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  {/* Rating Summary */}
                  <div className="lg:col-span-1">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 text-center border border-blue-100">
                      <div className="text-5xl font-black text-blue-600 mb-2">
                        {(averageRating || product.rating).toFixed(1)}
                      </div>
                      <div className="flex justify-center gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            className={`h-5 w-5 ${star <= Math.round(averageRating || product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} 
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">از {reviews.length} دیدگاه</p>
                      
                      {/* Rating Distribution */}
                      <div className="mt-6 space-y-2">
                        {ratingDistribution.map((item) => (
                          <div key={item.stars} className="flex items-center gap-2 text-sm">
                            <span className="w-4 text-gray-600">{item.stars}</span>
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <Progress value={item.percentage} className="h-2 flex-grow" />
                            <span className="w-8 text-gray-500 text-xs">{item.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Reviews List */}
                  <div className="lg:col-span-3">
                    <ProductReviews productId={product.id} />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Separator */}
          <div className="w-full border-t border-gray-200 my-8"></div>

          {/* Promotional Banners - Pinterest Masonry Style */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Large Banner */}
            <div className="md:col-span-2 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-3xl p-8 text-white relative overflow-hidden group hover:shadow-2xl transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600/50 to-fuchsia-600/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <Gift className="h-6 w-6 text-pink-300" />
                  <span className="bg-white/20 px-3 py-1 rounded-full text-sm">پیشنهاد ویژه</span>
                </div>
                <h3 className="text-3xl font-bold mb-3">فروش ویژه پایان فصل</h3>
                <p className="text-lg text-purple-100 mb-6">تا 50% تخفیف روی تمام محصولات</p>
                <Button className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-8 py-3 rounded-xl">
                  مشاهده تخفیف‌ها
                </Button>
              </div>
            </div>
            
            {/* Small Banners */}
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl p-6 text-white hover:shadow-xl transition-all duration-300">
                <Zap className="h-8 w-8 mb-3" />
                <h4 className="font-bold text-lg mb-1">ارسال رایگان</h4>
                <p className="text-sm text-emerald-100">خرید بالای 500 هزار تومان</p>
              </div>
              
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white hover:shadow-xl transition-all duration-300">
                <Star className="h-8 w-8 mb-3" />
                <h4 className="font-bold text-lg mb-1">امتیاز و جایزه</h4>
                <p className="text-sm text-amber-100">با ثبت دیدگاه امتیاز بگیرید</p>
              </div>
            </div>
          </div>

          {/* Smart Recommendations Section (powered by /api/Product/products) */}
          <ProductRecommendations
            currentProductId={product.id}
            currentCategory={product.category}
            currentBrand={product.brand}
            productsPool={apiCatalog}
          />

          {/* Related Products — fetched from /api/Product/products/search/category */}
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden p-8 mb-8 border border-gray-100 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">محصولات مشابه</h2>
              <Link 
                to={`/category/${product.category}`} 
                className="text-primary hover:underline text-sm font-medium flex items-center gap-1"
              >
                مشاهده همه
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <ProductCarousel 
              title="" 
              viewAllLink={`/category/${product.category}`}
              products={(
                apiSimilar && apiSimilar.length > 0
                  ? apiSimilar
                  : (apiCatalog ?? allProducts).filter(
                      (p) => p.id !== product.id && p.category === product.category,
                    )
              ).slice(0, 8)}
            />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetails;
