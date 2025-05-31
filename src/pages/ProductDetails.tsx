
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Truck, Shield, RotateCcw } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import ProductReviews from '@/components/product/ProductReviews';
import ProductSpecifications from '@/components/product/ProductSpecifications';
import ProductImageSection from '@/components/product/ProductImageSection';
import ProductInfoSection from '@/components/product/ProductInfoSection';
import ProductPurchaseBox from '@/components/product/ProductPurchaseBox';
import { featuredProducts } from '@/data/mock-data';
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
  const getProductReviews = useReviewStore(state => state.getProductReviews);
  const getAverageRating = useReviewStore(state => state.getAverageRating);
  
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
          <div className="bg-white rounded-lg mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-8">
              <ProductImageSection product={product} />
              <ProductInfoSection 
                product={product} 
                categoryName={categoryName}
                averageRating={averageRating}
                reviewsCount={reviews.length}
              />
              <ProductPurchaseBox product={product} />
            </div>
          </div>

          {/* Services Banner */}
          <div className="bg-white rounded-lg p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
                <Truck className="h-10 w-10 text-blue-600" />
                <div>
                  <h4 className="font-medium">ارسال سریع</h4>
                  <p className="text-sm text-gray-600">ارسال در کمتر از 24 ساعت</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
                <Shield className="h-10 w-10 text-green-600" />
                <div>
                  <h4 className="font-medium">ضمانت اصالت</h4>
                  <p className="text-sm text-gray-600">ضمانت اصل بودن کالا</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-orange-50 rounded-lg">
                <RotateCcw className="h-10 w-10 text-orange-600" />
                <div>
                  <h4 className="font-medium">ضمانت بازگشت</h4>
                  <p className="text-sm text-gray-600">7 روز ضمانت بازگشت کالا</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Product Details Tabs */}
          <div className="bg-white rounded-lg p-8 mb-6">
            <Tabs defaultValue="details">
              <TabsList className="w-full justify-start mb-8">
                <TabsTrigger value="details">مشخصات</TabsTrigger>
                <TabsTrigger value="description">بررسی تخصصی</TabsTrigger>
                <TabsTrigger value="reviews">دیدگاه‌ها ({reviews.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details">
                <ProductSpecifications product={product} />
              </TabsContent>
              
              <TabsContent value="description">
                <div className="prose max-w-none text-right leading-relaxed">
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
          <div className="bg-white rounded-lg p-8 mb-8">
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
