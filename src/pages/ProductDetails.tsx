
import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, Share, ArrowRight, Check, Search } from 'lucide-react';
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
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow py-6 md:py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-500 mb-6 flex items-center space-x-2 space-x-reverse flex-wrap text-right bg-white p-3 rounded-lg shadow-sm">
            <Link to="/" className="hover:text-primary transition-colors">فروشگاه</Link>
            <span>/</span>
            <Link to={`/category/${product.category}`} className="hover:text-primary transition-colors">{categoryName}</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">{product.name}</span>
          </div>
          
          {/* Product Header */}
          <Card className="p-6 md:p-10 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
              <ProductImageGallery mainImage={product.image} productName={product.name} />
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold text-right">{product.name}</h1>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" className="h-10 w-10">
                        <Share className="h-5 w-5" />
                      </Button>
                      <Button variant="outline" size="icon" className="h-10 w-10">
                        <Heart className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center">
                      <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm text-gray-600 mr-1">{averageRating.toFixed(1)}</span>
                    </div>
                    <span className="text-gray-400">|</span>
                    <Link to="#reviews" className="text-sm text-gray-600 hover:text-primary">{reviews.length} دیدگاه</Link>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>برند:</span>
                    <Link to={`/category/${product.category}?brand=asus`} className="text-primary">ایسوس</Link>
                  </div>
                </div>
                
                <div className="border-t pt-6">
                  <div className="flex justify-between items-start mb-6">
                    {product.discountPrice ? (
                      <div className="space-y-2">
                        <span className="text-2xl font-bold text-primary">
                          {product.discountPrice.toLocaleString()} تومان
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500 line-through">
                            {product.price.toLocaleString()} تومان
                          </span>
                          <Badge variant="destructive" className="text-xs">
                            {product.discountPercentage}٪ تخفیف
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <span className="text-2xl font-bold">
                        {product.price.toLocaleString()} تومان
                      </span>
                    )}
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="text-sm font-medium mb-3 text-gray-700">انتخاب رنگ:</h3>
                    <div className="flex gap-3">
                      <div className="h-8 w-8 rounded-full bg-black ring-2 ring-offset-2 ring-primary cursor-pointer"></div>
                      <div className="h-8 w-8 rounded-full bg-blue-600 cursor-pointer"></div>
                      <div className="h-8 w-8 rounded-full bg-gray-300 cursor-pointer"></div>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="text-sm font-medium mb-3 text-gray-700">تعداد:</h3>
                    <div className="flex items-center w-32 border rounded-lg">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-r-none"
                        onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                      >
                        <span className="text-xl">-</span>
                      </Button>
                      <span className="flex-1 text-center font-medium">{quantity}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-l-none"
                        onClick={() => setQuantity(quantity + 1)}
                      >
                        <span className="text-xl">+</span>
                      </Button>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full h-12 text-base"
                    onClick={handleAddToBasket}
                  >
                    <ShoppingCart className="h-5 w-5 ml-2" />
                    افزودن به سبد خرید
                  </Button>
                  
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-5 w-5 text-green-500" />
                      <span>موجود در انبار</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-5 w-5 text-green-500" />
                      <span>ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-5 w-5 text-green-500" />
                      <span>۷ روز ضمانت بازگشت کالا</span>
                    </div>
                  </div>
                </div>
                
                <Card className="overflow-hidden">
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-500">فروشنده:</div>
                      <div className="font-medium">پارسی‌بازار</div>
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-500">گارانتی:</div>
                      <div>۱۸ ماه گارانتی</div>
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-500">ارسال:</div>
                      <div className="text-green-600">ارسال رایگان</div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </Card>
          
          {/* Product Details Tabs */}
          <Card className="p-6 md:p-8 mb-10">
            <Tabs defaultValue="details">
              <TabsList className="w-full justify-start overflow-x-auto mb-6">
                <TabsTrigger value="details">مشخصات محصول</TabsTrigger>
                <TabsTrigger value="description">توضیحات</TabsTrigger>
                <TabsTrigger value="reviews" id="reviews">دیدگاه‌ها ({reviews.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details">
                <ProductSpecifications product={product} />
              </TabsContent>
              
              <TabsContent value="description">
                <div className="prose prose-lg max-w-none text-right">
                  <p>
                    لپ تاپ ایسوس مدل ROG Strix G18 یکی از قدرتمندترین لپ تاپ‌های گیمینگ موجود در بازار است. این لپ تاپ مجهز به پردازنده Intel Core i9-14900HX و کارت گرافیک NVIDIA RTX 4070 می‌باشد که عملکرد فوق‌العاده‌ای را برای اجرای بازی‌های سنگین و نرم‌افزارهای حرفه‌ای فراهم می‌کند.
                  </p>
                  <p>
                    صفحه نمایش 18 اینچی با رزولوشن QHD و نرخ رفرش 240 هرتز، تجربه بصری فوق‌العاده‌ای را برای کاربران به ارمغان می‌آورد. سیستم خنک‌کننده پیشرفته با فناوری Intelligent Cooling، امکان استفاده طولانی‌مدت از این لپ تاپ را بدون افت عملکرد فراهم می‌کند.
                  </p>
                  <p>
                    طراحی منحصر به فرد و نورپردازی RGB قابل تنظیم، ظاهری چشم‌نواز به این لپ تاپ بخشیده است. کیبورد با کلیدهای مکانیکی و تاچ‌پد بزرگ، تجربه کاربری عالی را برای گیمرها و کاربران حرفه‌ای فراهم می‌کند.
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="reviews">
                <ProductReviews productId={product.id} />
              </TabsContent>
            </Tabs>
          </Card>
          
          {/* Similar Products */}
          <section className="my-12">
            <ProductCarousel 
              title="محصولات مشابه" 
              viewAllLink={`/category/${product.category}`}
              products={featuredProducts.filter(p => p.id !== product.id && p.category === product.category).slice(0, 6)}
            />
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetails;
