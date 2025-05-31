import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Star, ShoppingCart, Heart, Share, ArrowRight, Check, Search, Maximize2, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import ProductInfo from '@/components/product/ProductInfo';
import ProductReviews from '@/components/product/ProductReviews';
import ProductSpecifications from '@/components/product/ProductSpecifications';
import { featuredProducts } from '@/data/mock-data';
import { useBasketStore } from '@/store/basketStore';
import { useReviewStore } from '@/store/reviewStore';

const categoryNameMap = {
  'electronics': 'کالای دیجیتال',
  'fashion': 'مد و پوشاک',
  'home': 'خانه و آشپزخانه',
  'beauty': 'آرایشی و بهداشتی',
  'sports': 'ورزشی',
  'toys': 'اسباب‌بازی',
  'books': 'کتاب و لوازم التحریر',
  'grocery': 'سوپرمارکت',
};

const ProductDetails = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const addToBasket = useBasketStore(state => state.addItem);
  const getProductReviews = useReviewStore(state => state.getProductReviews);
  const getAverageRating = useReviewStore(state => state.getAverageRating);
  
  const [quantity, setQuantity] = useState(1);
  
  const product = featuredProducts.find(p => p.id === Number(id));
  
  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">محصول یافت نشد</h1>
      <Link to="/" className="text-primary hover:underline">بازگشت به صفحه اصلی</Link>
    </div>
  );

  // Get the Persian category name
  const categoryName = categoryNameMap[product.category as keyof typeof categoryNameMap] || product.category;
  
  // Get product reviews
  const reviews = getProductReviews(product.id);
  const averageRating = getAverageRating(product.id);
  
  const handleAddToBasket = () => {
    addToBasket(product, quantity);
    toast({
      title: "به سبد خرید افزوده شد",
      description: `${product.name} با موفقیت به سبد خرید شما افزوده شد.`,
    });
  };

  const scrollToSpecifications = () => {
    const specificationsTab = document.querySelector('[value="details"]') as HTMLElement;
    if (specificationsTab) {
      specificationsTab.click();
      setTimeout(() => {
        const tabsContainer = document.querySelector('[role="tabpanel"]');
        if (tabsContainer) {
          tabsContainer.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar />
      
      <main className="flex-grow py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumb with enhanced styling */}
          <div className="text-sm text-gray-500 mb-8 flex items-center space-x-2 space-x-reverse flex-wrap text-right bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <Link to="/" className="hover:text-primary transition-colors font-medium">فروشگاه</Link>
            <span className="text-gray-300">/</span>
            <Link to={`/category/${product.category}`} className="hover:text-primary transition-colors font-medium">{categoryName}</Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 font-semibold">{product.name}</span>
          </div>

          {/* Special Offer Banner */}
          <div className="mb-8">
            <Card className="bg-gradient-to-r from-red-500 to-pink-500 text-white p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">🔥 پیشنهاد ویژه امروز</h3>
                  <p className="opacity-90 text-sm">تا ۵۰٪ تخفیف برای خرید بالای ۱ میلیون تومان + ارسال رایگان</p>
                </div>
                <div className="text-2xl font-bold">۵۰٪</div>
              </div>
            </Card>
          </div>
          
          {/* Product Header with enhanced spacing */}
          <Card className="p-8 md:p-12 mb-12 rounded-2xl shadow-lg border-0 bg-white">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16">
              <div className="space-y-6">
                <div className="relative">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg"
                      >
                        <Maximize2 className="h-5 w-5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl w-full p-0">
                      <div className="p-6">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                  <ProductImageGallery mainImage={product.image} productName={product.name} />
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-3">
                    <h1 className="text-xl font-semibold text-right leading-relaxed">{product.name}</h1>
                    <div className="flex gap-3">
                      <Button variant="outline" size="icon" className="h-10 w-10 rounded-full hover:scale-110 transition-transform">
                        <Share className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" className="h-10 w-10 rounded-full hover:scale-110 transition-transform hover:text-red-500">
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < Math.floor(averageRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <span className="text-sm font-semibold">{averageRating.toFixed(1)}</span>
                    </div>
                    <span className="text-gray-400">|</span>
                    <Link to="#reviews" className="text-primary hover:underline font-medium text-sm">{reviews.length} دیدگاه مشتریان</Link>
                  </div>
                  
                  <div className="flex items-center gap-3 text-gray-600 bg-blue-50 p-3 rounded-xl">
                    <span className="font-medium text-sm">برند:</span>
                    <Link to={`/category/${product.category}?brand=asus`} className="text-primary font-semibold hover:underline text-sm">ایسوس</Link>
                  </div>

                  {/* Specifications Button */}
                  <div className="mt-4">
                    <Button 
                      variant="outline" 
                      className="w-full h-10 text-sm rounded-xl border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300"
                      onClick={scrollToSpecifications}
                    >
                      <FileText className="h-4 w-4 ml-2" />
                      مشاهده مشخصات فنی
                    </Button>
                  </div>
                </div>
                
                <Separator className="my-6" />
                
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 p-5 rounded-2xl">
                    {product.discountPrice ? (
                      <div className="space-y-2">
                        <span className="text-2xl font-bold text-green-600">
                          {product.discountPrice.toLocaleString()} تومان
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-base text-gray-500 line-through">
                            {product.price.toLocaleString()} تومان
                          </span>
                          <Badge variant="destructive" className="text-xs px-2 py-1 rounded-full">
                            {product.discountPercentage}٪ تخفیف
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <span className="text-2xl font-bold text-gray-900">
                        {product.price.toLocaleString()} تومان
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-base font-semibold mb-3 text-gray-700">انتخاب رنگ:</h3>
                      <div className="flex gap-3">
                        <div className="h-8 w-8 rounded-full bg-black ring-2 ring-offset-2 ring-primary cursor-pointer hover:scale-110 transition-transform"></div>
                        <div className="h-8 w-8 rounded-full bg-blue-600 cursor-pointer hover:scale-110 transition-transform"></div>
                        <div className="h-8 w-8 rounded-full bg-gray-300 cursor-pointer hover:scale-110 transition-transform"></div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-base font-semibold mb-3 text-gray-700">تعداد:</h3>
                      <div className="flex items-center w-32 border rounded-xl overflow-hidden">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-none hover:bg-gray-100"
                          onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                        >
                          <span className="text-lg">-</span>
                        </Button>
                        <span className="flex-1 text-center font-semibold text-base">{quantity}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-none hover:bg-gray-100"
                          onClick={() => setQuantity(quantity + 1)}
                        >
                          <span className="text-lg">+</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full h-12 text-base rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                    onClick={handleAddToBasket}
                  >
                    <ShoppingCart className="h-5 w-5 ml-2" />
                    افزودن به سبد خرید
                  </Button>
                  
                  <div className="space-y-3 bg-green-50 p-5 rounded-xl">
                    <div className="flex items-center gap-3 text-green-700">
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="font-medium text-sm">موجود در انبار</span>
                    </div>
                    <div className="flex items-center gap-3 text-green-700">
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="font-medium text-sm">ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان</span>
                    </div>
                    <div className="flex items-center gap-3 text-green-700">
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="font-medium text-sm">۷ روز ضمانت بازگشت کالا</span>
                    </div>
                  </div>
                </div>
                
                <Card className="overflow-hidden rounded-xl shadow-md">
                  <div className="p-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="text-gray-500 font-medium text-sm">فروشنده:</div>
                      <div className="font-bold text-base">پارسی‌بازار</div>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <div className="text-gray-500 font-medium text-sm">گارانتی:</div>
                      <div className="font-semibold text-sm">۱۸ ماه گارانتی</div>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <div className="text-gray-500 font-medium text-sm">ارسال:</div>
                      <div className="text-green-600 font-semibold text-sm">ارسال رایگان</div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </Card>

          {/* Marketing Banner */}
          <div className="mb-12">
            <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-2xl shadow-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">🚚</div>
                  <h4 className="font-bold text-base mb-1">ارسال سریع</h4>
                  <p className="opacity-90 text-sm">ارسال در کمتر از ۲۴ ساعت</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🔒</div>
                  <h4 className="font-bold text-base mb-1">پرداخت امن</h4>
                  <p className="opacity-90 text-sm">تضمین امنیت پرداخت</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🎁</div>
                  <h4 className="font-bold text-base mb-1">ضمانت کیفیت</h4>
                  <p className="opacity-90 text-sm">۷ روز ضمانت بازگشت</p>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Product Details Tabs with enhanced spacing */}
          <Card className="p-8 md:p-10 mb-16 rounded-2xl shadow-lg border-0">
            <Tabs defaultValue="details">
              <TabsList className="w-full justify-start overflow-x-auto mb-8 bg-gray-100 p-1 rounded-xl">
                <TabsTrigger value="details" className="px-5 py-2 rounded-lg font-medium text-sm">مشخصات محصول</TabsTrigger>
                <TabsTrigger value="description" className="px-5 py-2 rounded-lg font-medium text-sm">توضیحات</TabsTrigger>
                <TabsTrigger value="reviews" id="reviews" className="px-5 py-2 rounded-lg font-medium text-sm">دیدگاه‌ها ({reviews.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="mt-8">
                <ProductSpecifications product={product} />
              </TabsContent>
              
              <TabsContent value="description" className="mt-8">
                <div className="prose prose-base max-w-none text-right leading-relaxed">
                  <p className="text-base leading-relaxed mb-5">
                    لپ تاپ ایسوس مدل ROG Strix G18 یکی از قدرتمندترین لپ تاپ‌های گیمینگ موجود در بازار است. این لپ تاپ مجهز به پردازنده Intel Core i9-14900HX و کارت گرافیک NVIDIA RTX 4070 می‌باشد که عملکرد فوق‌العاده‌ای را برای اجرای بازی‌های سنگین و نرم‌افزارهای حرفه‌ای فراهم می‌کند.
                  </p>
                  <p className="text-base leading-relaxed mb-5">
                    صفحه نمایش 18 اینچی با رزولوشن QHD و نرخ رفرش 240 هرتز، تجربه بصری فوق‌العاده‌ای را برای کاربران به ارمغان می‌آورد. سیستم خنک‌کننده پیشرفته با فناوری Intelligent Cooling، امکان استفاده طولانی‌مدت از این لپ تاپ را بدون افت عملکرد فراهم می‌کند.
                  </p>
                  <p className="text-base leading-relaxed">
                    طراحی منحصر به فرد و نورپردازی RGB قابل تنظیم، ظاهری چشم‌نواز به این لپ تاپ بخشیده است. کیبورد با کلیدهای مکانیکی و تاچ‌پد بزرگ، تجربه کاربری عالی را برای گیمرها و کاربران حرفه‌ای فراهم می‌کند.
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="reviews" className="mt-8">
                <ProductReviews productId={product.id} />
              </TabsContent>
            </Tabs>
          </Card>

          {/* Notification Banner */}
          <div className="mb-16">
            <Card className="bg-gradient-to-r from-orange-400 to-red-500 text-white p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold mb-2">⚡ فروش ویژه آخر هفته</h3>
                  <p className="opacity-90 text-sm">فقط تا پایان هفته - تخفیف‌های باورنکردنی منتظر شماست!</p>
                </div>
                <Button variant="secondary" className="bg-white text-orange-600 hover:bg-gray-100 font-bold px-5 py-2 rounded-xl text-sm">
                  مشاهده پیشنهادات
                </Button>
              </div>
            </Card>
          </div>
          
          {/* Similar Products with enhanced spacing */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">محصولات مشابه</h2>
              <p className="text-gray-600 text-base">محصولات دیگری که ممکن است مورد علاقه شما باشد</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <ProductCarousel 
                title="" 
                viewAllLink={`/category/${product.category}`}
                products={featuredProducts.filter(p => p.id !== product.id && p.category === product.category).slice(0, 6)}
              />
            </div>
          </section>

          {/* Final CTA Banner */}
          <div className="mb-12">
            <Card className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-6 rounded-2xl shadow-lg text-center">
              <h3 className="text-lg font-bold mb-3">🎯 همین حالا خرید کنید!</h3>
              <p className="text-base opacity-90 mb-5">با خرید امروز از تخفیف‌های ویژه بهره‌مند شوید</p>
              <Button 
                variant="secondary" 
                className="bg-white text-green-600 hover:bg-gray-100 font-bold px-6 py-3 rounded-xl text-base"
                onClick={handleAddToBasket}
              >
                افزودن به سبد خرید
              </Button>
            </Card>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetails;
