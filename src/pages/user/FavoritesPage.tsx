
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useUserStore } from '@/store/userStore';
import { featuredProducts } from '@/data/mock-data';
import { Product } from '@/types/product';
import { useToast } from '@/hooks/use-toast';
import FavoriteHeader from '@/components/favorites/FavoriteHeader';
import FavoriteFilters from '@/components/favorites/FavoriteFilters';
import FavoriteProductList from '@/components/favorites/FavoriteProductList';

const FavoritesPage = () => {
  const { isAuthenticated } = useUserStore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'price-asc' | 'price-desc'>('price-asc');
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [viewType, setViewType] = useState<'grid' | 'list'>('grid');
  const [likedProducts, setLikedProducts] = useState<Product[]>([]);
  
  // Get liked products
  useEffect(() => {
    const liked = featuredProducts.filter(p => p.isFavorite);
    setLikedProducts(liked);
  }, []);
  
  if (!isAuthenticated) {
    return <Navigate to="/auth/login?redirect=/user/favorites" />;
  }
  
  // Filter and sort products
  const displayedProducts = [...likedProducts]
    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortOrder === 'price-asc') {
        return a.price - b.price;
      } else {
        return b.price - a.price;
      }
    });
  
  const handleToggleFavorite = (product: Product) => {
    // Update in the mock data
    const index = featuredProducts.findIndex(p => p.id === product.id);
    if (index !== -1) {
      featuredProducts[index].isFavorite = !featuredProducts[index].isFavorite;
    }
    
    // Update in the state
    setLikedProducts(prev => prev.filter(p => p.id !== product.id));
    
    toast({
      title: "از علاقه‌مندی‌ها حذف شد",
      description: product.name,
    });
  };
  
  const handleToggleCompare = (productId: number) => {
    setSelectedProducts(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        if (prev.length >= 4) {
          toast({
            title: "محدودیت مقایسه",
            description: "حداکثر 4 محصول را می‌توانید همزمان مقایسه کنید.",
            variant: "destructive",
          });
          return prev;
        }
        return [...prev, productId];
      }
    });
  };
  
  const compareUrl = selectedProducts.length > 1 
    ? `/compare?ids=${selectedProducts.join(',')}` 
    : '#';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <FavoriteHeader 
            viewType={viewType}
            onViewChange={setViewType}
          />
          
          <FavoriteFilters 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            selectedProducts={selectedProducts}
            compareUrl={compareUrl}
          />
          
          <FavoriteProductList 
            products={displayedProducts}
            searchTerm={searchTerm}
            handleToggleFavorite={handleToggleFavorite}
            handleToggleCompare={handleToggleCompare}
            selectedProducts={selectedProducts}
            viewType={viewType}
          />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default FavoritesPage;
