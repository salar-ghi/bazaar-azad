
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { featuredProducts } from '@/data/mock-data';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';
import CompareContent from '@/components/compare/CompareContent';
import EmptyCompare from '@/components/compare/EmptyCompare';

const ProductsComparePage = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { user, isAuthenticated, updateUser } = useUserStore();
  
  // Get product IDs from URL
  const productIds = searchParams.get('ids')?.split(',').map(Number) || [];
  
  // Filter products that exist and share the same category as the first product
  const firstProduct = featuredProducts.find(p => p.id === productIds[0]);
  const comparableProducts = firstProduct 
    ? featuredProducts.filter(p => 
        productIds.includes(p.id) && p.category === firstProduct.category
      )
    : [];
  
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
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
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
