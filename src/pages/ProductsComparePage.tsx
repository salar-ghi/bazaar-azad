
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { featuredProducts } from '@/data/mock-data';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';
import CompareContent from '@/components/compare/CompareContent';
import EmptyCompare from '@/components/compare/EmptyCompare';

const ProductsComparePage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAuthenticated } = useUserStore();
  const [comparableProducts, setComparableProducts] = useState([]);
  
  useEffect(() => {
    // Get product IDs from URL
    const productIds = searchParams.get('ids')?.split(',').map(Number) || [];
    
    // Filter products that exist and share the same category as the first product
    const firstProduct = featuredProducts.find(p => p.id === productIds[0]);
    
    if (firstProduct) {
      const filteredProducts = featuredProducts.filter(p => 
        productIds.includes(p.id) && p.category === firstProduct.category
      );
      setComparableProducts(filteredProducts);
    } else {
      setComparableProducts([]);
    }
  }, [searchParams]);
  
  // Handle like/unlike product
  const handleToggleFavorite = (productId: number) => {
    if (!isAuthenticated) {
      toast({
        title: "لطفاً وارد حساب کاربری شوید",
        description: "برای افزودن محصول به علاقه‌مندی‌ها، ابتدا باید وارد حساب کاربری خود شوید.",
      });
      return;
    }
    
    // This is a simplified implementation
    // In a real app, you would update this in a backend API
    const updatedProducts = [...featuredProducts];
    const productIndex = updatedProducts.findIndex(p => p.id === productId);
    
    if (productIndex >= 0) {
      updatedProducts[productIndex].isFavorite = !updatedProducts[productIndex].isFavorite;
      
      toast({
        title: updatedProducts[productIndex].isFavorite ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد",
        description: updatedProducts[productIndex].name,
      });
      
      // Force re-render by re-applying the filter
      const firstProductId = Number(searchParams.get('ids')?.split(',')[0]);
      const firstProduct = updatedProducts.find(p => p.id === firstProductId);
      
      if (firstProduct) {
        const productIds = searchParams.get('ids')?.split(',').map(Number) || [];
        const newComparableProducts = updatedProducts.filter(p => 
          productIds.includes(p.id) && p.category === firstProduct.category
        );
        setComparableProducts(newComparableProducts);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={pageSeo['compare'].title} description={pageSeo['compare'].description} path={pageSeo['compare'].path} />
      <Navbar />
      
      <main className="flex-grow container mx-auto py-8 px-4">
        {comparableProducts.length === 0 ? (
          <EmptyCompare />
        ) : (
          <CompareContent 
            comparableProducts={comparableProducts} 
            handleToggleFavorite={handleToggleFavorite}
          />
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductsComparePage;
