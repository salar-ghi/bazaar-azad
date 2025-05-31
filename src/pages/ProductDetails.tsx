
import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Star, ShoppingCart, Heart, Share, ArrowRight, Check, Search, Maximize2, FileText, Truck, Shield, RotateCcw } from 'lucide-react';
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

  const categoryName = categoryNameMap[product.category as keyof typeof categoryNameMap] || product.category;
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
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-500 py-4 flex items-center space-x-2 space-x-reverse text-right">
            <Link to="/" className="hover:text-primary transition-colors">دیجی‌کالا</Link>
            <span className="text-gray-300">/</span>
            <Link to={`/category/${product.category}`} className="hover:text-primary transition-colors">{categoryName}</Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">{product.name}</span>
          </div>

          {/* Main Product Section */}
          <div className="bg-white rounded-lg mb-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
              {/* Product Images - 5 columns */}
              <div className="lg:col-span-5">
                <div className="sticky top-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white shadow-lg"
                      >
                        <Maximize2 className="h-4 w-4" />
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
              
              {/* Product Info - 4 columns */}
              <div className="lg:col-span-4 space-y-4">
                <div>
                  <h1 className="text-lg font-medium text-right leading-relaxed mb-3">{product.name}</h1>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < Math.floor(averageRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">{averageRating.toFixed(1)}</span>
                      <span className="text-gray-400">|</span>
                      <Link to="#reviews" className="text-primary hover:underline text-sm">{reviews.length} دیدگاه</Link>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <span>برند:</span>
                    <Link to={`/category/${product.category}?brand=asus`} className="text-primary hover:underline">ایسوس</Link>
                  </div>

                  {/* Features */}
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-4 w-4 text-green-500" />
                      <span>گارانتی 18 ماهه</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-4 w-4 text-green-500" />
                      <span>ارسال رایگان</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-4 w-4 text-green-500" />
                      <span>7 روز ضمانت بازگشت</span>
                    </div>
                  </div>

                  {/* Specifications Button */}
                  <Button 
                    variant="outline" 
                    className="w-full mb-4 text-sm"
                    onClick={scrollToSpecifications}
                  >
                    <FileText className="h-4 w-4 ml-2" />
                    مشاهده مشخصات فنی
                  </Button>
                </div>
              </div>
              
              {/* Purchase Box - 3 columns */}
              <div className="lg:col-span-3">
                <Card className="p-4 sticky top-4">
                  <div className="space-y-4">
                    {/* Seller Info */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">فروشنده</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">دیجی‌کالا</span>
                        <Badge variant="secondary" className="text-xs">رسمی</Badge>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Price */}
                    <div className="space-y-2">
                      {product.discountPrice ? (
                        <>
                          <div className="flex items-center justify-between">
                            <Badge variant="destructive" className="text-xs">
                              {product.discountPercentage}٪
                            </Badge>
                            <span className="text-sm text-gray-500 line-through">
                              {product.price.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-xl font-bold text-left">
                            {product.discountPrice.toLocaleString()}
                            <span className="text-sm font-normal text-gray-600 mr-1">تومان</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-xl font-bold text-left">
                          {product.price.toLocaleString()}
                          <span className="text-sm font-normal text-gray-600 mr-1">تومان</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Quantity */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">تعداد</span>
                      <div className="flex items-center border rounded-lg">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                        >
                          <span>-</span>
                        </Button>
                        <span className="px-3 text-sm">{quantity}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => setQuantity(quantity + 1)}
                        >
                          <span>+</span>
                        </Button>
                      </div>
                    </div>
                    
                    {/* Add to Cart */}
                    <Button 
                      className="w-full"
                      onClick={handleAddToBasket}
                    >
                      <ShoppingCart className="h-4 w-4 ml-2" />
                      افزودن به سبد خرید
                    </Button>
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" className="flex-1">
                        <Heart className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" className="flex-1">
                        <Share className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>

          {/* Services Banner */}
          <div className="bg-white rounded-lg p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <Truck className="h-8 w-8 text-blue-600" />
                <div>
                  <h4 className="font-medium text-sm">ارسال سریع</h4>
                  <p className="text-xs text-gray-600">ارسال در کمتر از 24 ساعت</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <Shield className="h-8 w-8 text-green-600" />
                <div>
                  <h4 className="font-medium text-sm">ضمانت اصالت</h4>
                  <p className="text-xs text-gray-600">ضمانت اصل بودن کالا</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                <RotateCcw className="h-8 w-8 text-orange-600" />
                <div>
                  <h4 className="font-medium text-sm">ضمانت بازگشت</h4>
                  <p className="text-xs text-gray-600">7 روز ضمانت بازگشت کالا</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Product Details Tabs */}
          <div className="bg-white rounded-lg p-6 mb-4">
            <Tabs defaultValue="details">
              <TabsList className="w-full justify-start mb-6">
                <TabsTrigger value="details">مشخصات</TabsTrigger>
                <TabsTrigger value="description">بررسی تخصصی</TabsTrigger>
                <TabsTrigger value="reviews">دیدگاه‌ها ({reviews.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details">
                <ProductSpecifications product={product} />
              </TabsContent>
              
              <TabsContent value="description">
                <div className="prose max-w-none text-right text-sm leading-relaxed">
                  <p className="mb-4">
                    لپ تاپ ایسوس مدل ROG Strix G18 یکی از قدرتمندترین لپ تاپ‌های گیمینگ موجود در بازار است. این لپ تاپ مجهز به پردازنده Intel Core i9-14900HX و کارت گرافیک NVIDIA RTX 4070 می‌باشد که عملکرد فوق‌العاده‌ای را برای اجرای بازی‌های سنگین و نرم‌افزارهای حرفه‌ای فراهم می‌کند.
                  </p>
                  <p className="mb-4">
                    صفحه نمایش 18 اینچی با رزولوشن QHD و نرخ رفرش 240 هرتز، تجربه بصری فوق‌العاده‌ای را برای کاربران به ارمغان می‌آورد. سیستم خنک‌کننده پیشرفته با فناوری Intelligent Cooling، امکان استفاده طولانی‌مدت از این لپ تاپ را بدون افت عملکرد فراهم می‌کند.
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="reviews">
                <ProductReviews productId={product.id} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Related Products */}
          <div className="bg-white rounded-lg p-6 mb-8">
            <h2 className="text-lg font-medium mb-6 text-right">محصولات مشابه</h2>
            <ProductCarousel 
              title="" 
              viewAllLink={`/category/${product.category}`}
              products={featuredProducts.filter(p => p.id !== product.id && p.category === product.category).slice(0, 6)}
            />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetails;
