
import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useUserStore } from '@/store/userStore';
import { featuredProducts } from '@/data/mock-data';
import { Product } from '@/types/product';
import { Search, Heart, ShoppingCart, HeartOff, SplitSquare, SortAsc, SortDesc } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const FavoritesPage = () => {
  const { isAuthenticated } = useUserStore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'price-asc' | 'price-desc'>('price-asc');
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  
  // Mock liked products (in a real app, this would come from the user's profile)
  const likedProducts = featuredProducts.filter(p => p.isFavorite);
  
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
    product.isFavorite = !product.isFavorite;
    toast({
      title: product.isFavorite ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد",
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
          <div className="bg-gradient-to-r from-red-500/90 to-pink-500/80 text-white p-6 rounded-xl mb-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold mb-2">محصولات مورد علاقه</h1>
                <p className="opacity-90">محصولاتی که پسندیده‌اید</p>
              </div>
              <div className="mt-4 md:mt-0">
                <Heart className="h-12 w-12 opacity-80" />
              </div>
            </div>
          </div>
          
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                <div className="relative flex-grow max-w-sm">
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="جستجو در محصولات مورد علاقه..."
                    className="pl-10"
                  />
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setSortOrder(sortOrder === 'price-asc' ? 'price-desc' : 'price-asc')}
                    className="gap-2"
                  >
                    {sortOrder === 'price-asc' ? (
                      <>
                        <SortAsc className="h-4 w-4" />
                        <span>قیمت: صعودی</span>
                      </>
                    ) : (
                      <>
                        <SortDesc className="h-4 w-4" />
                        <span>قیمت: نزولی</span>
                      </>
                    )}
                  </Button>
                  {selectedProducts.length > 1 && (
                    <Button asChild>
                      <Link to={compareUrl} className="gap-2">
                        <SplitSquare className="h-4 w-4" />
                        <span>مقایسه ({selectedProducts.length})</span>
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          {displayedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {displayedProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden group transition-all duration-300 hover:shadow-md">
                  <div className="relative h-48 bg-gray-100">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-contain p-4"
                    />
                    
                    {product.discountPercentage && (
                      <Badge className="absolute top-2 right-2 bg-red-500">
                        {product.discountPercentage}٪-
                      </Badge>
                    )}
                    
                    {product.isNew && (
                      <Badge className="absolute top-2 left-2 bg-blue-500">
                        جدید
                      </Badge>
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button variant="secondary" size="sm" asChild>
                        <Link to={`/product/${product.id}`}>مشاهده</Link>
                      </Button>
                      <Button size="sm">
                        <ShoppingCart className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="h-12 overflow-hidden mb-2">
                      <Link 
                        to={`/product/${product.id}`}
                        className="font-medium line-clamp-2 hover:text-primary transition-colors"
                      >
                        {product.name}
                      </Link>
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                      <div>
                        <div className="font-bold text-primary">
                          {product.price.toLocaleString()} تومان
                        </div>
                        {product.discountPrice && (
                          <div className="text-xs text-gray-500 line-through">
                            {product.discountPrice.toLocaleString()} تومان
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8" 
                          onClick={() => handleToggleFavorite(product)}
                        >
                          <HeartOff className="h-4 w-4 text-red-500" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={`h-8 w-8 ${selectedProducts.includes(product.id) ? 'bg-primary/10' : ''}`}
                          onClick={() => handleToggleCompare(product.id)}
                        >
                          <SplitSquare className={`h-4 w-4 ${selectedProducts.includes(product.id) ? 'text-primary' : 'text-gray-500'}`} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <HeartOff className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">هیچ محصولی در لیست علاقه‌مندی‌ها وجود ندارد.</p>
              <p className="text-sm text-gray-400 mt-1 mb-4">
                {searchTerm 
                  ? "محصولی با عبارت جستجو شده یافت نشد."
                  : "برای افزودن محصول به لیست علاقه‌مندی‌ها، روی آیکون قلب در صفحه محصول کلیک کنید."}
              </p>
              <Button asChild>
                <Link to="/">مشاهده محصولات</Link>
              </Button>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default FavoritesPage;
