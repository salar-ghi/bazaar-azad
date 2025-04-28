
import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import { featuredProducts } from '@/data/mock-data';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import ProductInfo from '@/components/product/ProductInfo';
import ProductTabs from '@/components/product/ProductTabs';
import { Card } from '@/components/ui/card';

const ProductDetails = () => {
  const { id } = useParams();
  const product = featuredProducts.find(p => p.id === Number(id));

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">محصول یافت نشد</h1>
      <a href="/" className="text-primary hover:underline">بازگشت به صفحه اصلی</a>
    </div>
  );

  // Extract category name in Persian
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
  
  const categoryName = categoryNameMap[product.category as keyof typeof categoryNameMap] || product.category;
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow py-6 md:py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-500 mb-6 flex items-center space-x-2 space-x-reverse flex-wrap text-right bg-white p-3 rounded-lg shadow-sm">
            <a href="/" className="hover:text-primary transition-colors">فروشگاه</a>
            <span>/</span>
            <a href={`/category/${product.category}`} className="hover:text-primary transition-colors">{categoryName}</a>
            <span>/</span>
            <span className="text-gray-900 font-medium">{product.name}</span>
          </div>
          
          {/* Product Header */}
          <Card className="p-6 md:p-10 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
              <ProductImageGallery mainImage={product.image} productName={product.name} />
              <ProductInfo product={product} />
            </div>
          </Card>
          
          {/* Product Details Tabs */}
          <Card className="p-6 md:p-8 mb-10">
            <ProductTabs />
          </Card>
          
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
