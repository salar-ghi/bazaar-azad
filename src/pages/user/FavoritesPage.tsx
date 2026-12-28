
import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { useUserStore } from '@/store/userStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useFavorites } from '@/hooks/useFavorites';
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

  const removeFromWishlist = useWishlistStore((state) => state.removeItem);
  const { products: likedProducts, isLoading } = useFavorites();

  if (!isAuthenticated) {
    return <Navigate to="/auth/login?redirect=/user/favorites" />;
  }

  const effectivePrice = (p: Product) =>
    p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
      ? p.discountPrice
      : p.price;

  const displayedProducts = [...likedProducts]
    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) =>
      sortOrder === 'price-asc'
        ? effectivePrice(a) - effectivePrice(b)
        : effectivePrice(b) - effectivePrice(a),
    );

  const handleToggleFavorite = (product: Product) => {
    removeFromWishlist(product.id);
    toast({
      title: 'از علاقه‌مندی‌ها حذف شد',
      description: product.name,
    });
  };

  const handleToggleCompare = (productId: number) => {
    setSelectedProducts(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      }
      if (prev.length >= 4) {
        toast({
          title: 'محدودیت مقایسه',
          description: 'حداکثر 4 محصول را می‌توانید همزمان مقایسه کنید.',
          variant: 'destructive',
        });
        return prev;
      }
      return [...prev, productId];
    });
  };

  const compareUrl = selectedProducts.length > 1
    ? `/compare?ids=${selectedProducts.join(',')}`
    : '#';

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="علاقه‌مندی‌های من"
        description="مشاهده و مدیریت لیست کالاهای مورد علاقه در بازار آزاد."
        path="/user/favorites"
        noindex
      />
      <Navbar />

      <main className="flex-grow py-5 sm:py-6 bg-gray-50">
        <div className="container mx-auto px-3 sm:px-4">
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

          {isLoading && likedProducts.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-500">در حال دریافت اطلاعات...</div>
          ) : (
            <FavoriteProductList
              products={displayedProducts}
              searchTerm={searchTerm}
              handleToggleFavorite={handleToggleFavorite}
              handleToggleCompare={handleToggleCompare}
              selectedProducts={selectedProducts}
              viewType={viewType}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FavoritesPage;
