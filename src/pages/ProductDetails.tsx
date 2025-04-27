
import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCarousel from '@/components/home/ProductCarousel';
import { featuredProducts } from '@/data/mock-data';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import ProductInfo from '@/components/product/ProductInfo';
import ProductTabs from '@/components/product/ProductTabs';

const ProductDetails = () => {
  const { id } = useParams();
  const product = featuredProducts.find(p => p.id === Number(id));

  if (!product) return <div>محصول یافت نشد</div>;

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
            <ProductImageGallery mainImage={product.image} productName={product.name} />
            <ProductInfo product={product} />
          </div>
          
          {/* Product Details Tabs */}
          <ProductTabs />
          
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
