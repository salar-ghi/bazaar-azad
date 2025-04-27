
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Share, MessageSquare, ChevronDown, ChevronUp, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import { featuredProducts } from '@/data/mock-data';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const ProductDetails = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  
  // For now using mock data - would be replaced with API call
  const product = featuredProducts.find(p => p.id === Number(id));

  if (!product) return <div>محصول یافت نشد</div>;

  const handleAddToCart = () => {
    toast({
      title: "به سبد خرید افزوده شد",
      description: `${product.name} با موفقیت به سبد خرید شما افزوده شد.`,
    });
  };

  const handleQuantityChange = (action: 'increase' | 'decrease') => {
    if (action === 'increase') {
      setQuantity(prev => prev + 1);
    } else if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-500 mb-6 flex items-center space-x-2 space-x-reverse flex-wrap text-right">
            <span>فروشگاه</span>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="text-gray-900">{product.name}</span>
          </div>
          
          {/* Product Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
            {/* Product Images */}
            <div className="space-y-5">
              <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 border">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-contain p-6"
                />
              </div>
              <Carousel>
                <CarouselContent>
                  {[...Array(4)].map((_, i) => (
                    <CarouselItem key={i} className="basis-1/4 md:basis-1/4">
                      <div 
                        className={cn(
                          "aspect-square rounded-lg overflow-hidden bg-gray-50 cursor-pointer border",
                          selectedImage === i && "ring-2 ring-primary"
                        )}
                        onClick={() => setSelectedImage(i)}
                      >
                        <img 
                          src={product.image} 
                          alt={`تصویر ${i + 1}`}
                          className="w-full h-full object-contain p-2"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="absolute -left-4" />
                <CarouselNext className="absolute -right-4" />
              </Carousel>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-right mb-2">{product.name}</h1>
                
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm text-gray-600 mr-1">{product.rating}</span>
                  </div>
                  <span className="text-gray-400">|</span>
                  <span className="text-sm text-gray-600">۱۲۳ دیدگاه</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>برند:</span>
                  <span className="text-primary">ایسوس</span>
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
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="h-10 w-10">
                      <Share className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="icon" className="h-10 w-10">
                      <Heart className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
                
                {/* Color selection */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 text-gray-700">انتخاب رنگ:</h3>
                  <div className="flex gap-2">
                    <div className="h-8 w-8 rounded-full bg-black ring-2 ring-offset-2 ring-primary cursor-pointer"></div>
                    <div className="h-8 w-8 rounded-full bg-blue-600 cursor-pointer"></div>
                    <div className="h-8 w-8 rounded-full bg-gray-300 cursor-pointer"></div>
                  </div>
                </div>
                
                {/* Quantity selector */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 text-gray-700">تعداد:</h3>
                  <div className="flex items-center border rounded-lg w-32">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-10 w-10" 
                      onClick={() => handleQuantityChange('decrease')}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="flex-1 text-center">{quantity}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-10 w-10"
                      onClick={() => handleQuantityChange('increase')}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <Button className="w-full h-12 text-base" onClick={handleAddToCart}>
                  <ShoppingCart className="h-5 w-5 ml-2" />
                  افزودن به سبد خرید
                </Button>
              </div>
              
              {/* Seller info */}
              <Card className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">فروشنده:</div>
                    <div className="font-medium">پارسی‌بازار</div>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <div className="text-sm text-gray-500">گارانتی:</div>
                    <div>۱۸ ماه گارانتی</div>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <div className="text-sm text-gray-500">ارسال:</div>
                    <div className="text-green-600">ارسال رایگان</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Product Details Tabs */}
          <Tabs defaultValue="details" className="my-10">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="details">مشخصات محصول</TabsTrigger>
              <TabsTrigger value="description">توضیحات</TabsTrigger>
              <TabsTrigger value="comments">دیدگاه‌ها</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="mt-6">
              <div className="space-y-6 text-right">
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
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">پردازنده:</span>
                    <span className="font-medium mr-2">Intel Core i9-14900HX</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">حافظه رم:</span>
                    <span className="font-medium mr-2">32 گیگابایت DDR5</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">کارت گرافیک:</span>
                    <span className="font-medium mr-2">NVIDIA RTX 4070</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">حافظه داخلی:</span>
                    <span className="font-medium mr-2">1TB SSD</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">صفحه نمایش:</span>
                    <span className="font-medium mr-2">18 اینچ QHD</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <span className="text-gray-600">سیستم عامل:</span>
                    <span className="font-medium mr-2">Windows 11</span>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="description" className="mt-6">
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
            
            <TabsContent value="comments" className="mt-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Button className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    ثبت دیدگاه جدید
                  </Button>
                  <div className="text-sm text-gray-600">۱۲۳ دیدگاه</div>
                </div>
                
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="border rounded-lg overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-sm">۴.۵</span>
                          </div>
                          <div className="text-sm text-gray-600">۲ روز پیش</div>
                        </div>
                        <div className="flex justify-between items-start mb-3">
                          <div className="text-sm text-gray-500">کاربر {i + 1}</div>
                          <div className="font-medium">خریدار محصول</div>
                        </div>
                        <p className="text-sm text-gray-800">
                          عالی بود! من از خریدم کاملا راضی هستم. سرعت پردازش فوق‌العاده است و برای بازی‌های سنگین بدون هیچ مشکلی کار می‌کند. صفحه نمایش کیفیت بالایی دارد و رنگ‌ها بسیار طبیعی هستند. تنها نکته منفی آن صدای فن در هنگام اجرای بازی‌های سنگین است.
                        </p>
                      </CardContent>
                    </Card>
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
