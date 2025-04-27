
import React from 'react';
import { useParams } from 'react-router-dom';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import { featuredProducts } from '@/data/mock-data';

const ProductDetails = () => {
  const { id } = useParams();
  // For now using mock data - would be replaced with API call
  const product = featuredProducts.find(p => p.id === Number(id));

  if (!product) return <div>محصول یافت نشد</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          {/* Product Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="aspect-square rounded-lg overflow-hidden bg-gray-100 cursor-pointer">
                    <img 
                      src={product.image} 
                      alt={`تصویر ${i + 1}`}
                      className="w-full h-full object-cover hover:opacity-80 transition-opacity"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <h1 className="text-2xl font-bold text-right">{product.name}</h1>
              
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm text-gray-600 mr-1">{product.rating}</span>
                </div>
                <span className="text-gray-400">|</span>
                <span className="text-sm text-gray-600">۱۲۳ دیدگاه</span>
              </div>
              
              <div className="border-t pt-6">
                <div className="flex justify-between items-start mb-4">
                  {product.discountPrice ? (
                    <div className="space-y-2">
                      <span className="text-2xl font-bold text-primary">
                        {product.discountPrice.toLocaleString()} تومان
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500 line-through">
                          {product.price.toLocaleString()} تومان
                        </span>
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
                          {product.discountPercentage}٪ تخفیف
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-2xl font-bold">
                      {product.price.toLocaleString()} تومان
                    </span>
                  )}
                  
                  <Button variant="outline" size="icon" className="h-10 w-10">
                    <Heart className="h-5 w-5" />
                  </Button>
                </div>
                
                <Button className="w-full h-12 text-base">
                  <ShoppingCart className="h-5 w-5 ml-2" />
                  افزودن به سبد خرید
                </Button>
              </div>
            </div>
          </div>
          
          {/* Product Details Tabs */}
          <Tabs defaultValue="details" className="my-8">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="details">مشخصات محصول</TabsTrigger>
              <TabsTrigger value="description">توضیحات</TabsTrigger>
              <TabsTrigger value="comments">دیدگاه‌ها</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="mt-6">
              <div className="space-y-4 text-right">
                <h3 className="text-lg font-medium">مشخصات فنی</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">برند:</span>
                    <span className="font-medium mr-2">ایسوس</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">مدل:</span>
                    <span className="font-medium mr-2">ROG Strix G18</span>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="description" className="mt-6">
              <div className="prose prose-lg max-w-none text-right">
                <p>
                  لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است.
                  چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="comments" className="mt-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Button>ثبت دیدگاه جدید</Button>
                  <div className="text-sm text-gray-600">۱۲۳ دیدگاه</div>
                </div>
                
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm">۴.۵</span>
                        </div>
                        <div className="text-sm text-gray-600">۲ روز پیش</div>
                      </div>
                      <p className="text-sm text-gray-800">
                        عالی بود! من راضی بودم از خریدم.
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          {/* Similar Products */}
          <section className="my-12">
            <ProductCarousel 
              title="محصولات مشابه" 
              viewAllLink={`/category/${product.category}`}
              products={featuredProducts.filter(p => p.id !== product.id).slice(0, 6)}
            />
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductDetails;
