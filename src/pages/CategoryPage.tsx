
import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { featuredProducts } from '@/data/mock-data';
import ProductCard from '@/components/product/ProductCard';
import BannerSection from '@/components/home/BannerSection';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter } from 'lucide-react';

const CategoryPage = () => {
  const { category } = useParams();
  const products = featuredProducts.filter(p => p.category.toLowerCase() === category?.toLowerCase());

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Category Header */}
        <div className="bg-gradient-to-r from-primary/5 to-secondary/5">
          <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-4 text-right">
              {category === 'electronics' ? 'کالای دیجیتال' :
               category === 'fashion' ? 'مد و پوشاک' :
               category === 'home' ? 'خانه و آشپزخانه' :
               'محصولات'}
            </h1>
            <div className="flex gap-4 items-center justify-end">
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                فیلتر
              </Button>
              <div className="relative flex-1 max-w-md">
                <Input
                  type="text"
                  placeholder="جستجو در این دسته..."
                  className="pl-10 pr-4"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>

        {/* Category Banners */}
        <BannerSection />

        {/* Products Grid */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;
