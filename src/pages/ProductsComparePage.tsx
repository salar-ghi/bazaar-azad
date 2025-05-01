
import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { featuredProducts } from '@/data/mock-data';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, ArrowLeft, Star, Check, Minus, ShoppingCart, Heart } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';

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
  
  // Get all unique specifications from products
  const allSpecs = [
    { id: 'price', name: 'قیمت', type: 'price' },
    { id: 'rating', name: 'امتیاز کاربران', type: 'rating' },
    { id: 'brand', name: 'برند', type: 'text' },
    { id: 'model', name: 'مدل', type: 'text' },
    { id: 'color', name: 'رنگ', type: 'text' },
    { id: 'warranty', name: 'گارانتی', type: 'text' },
    { id: 'memory', name: 'حافظه داخلی', type: 'text' },
    { id: 'ram', name: 'رم', type: 'text' },
    { id: 'camera', name: 'دوربین', type: 'text' },
    { id: 'battery', name: 'باتری', type: 'text' },
    { id: 'display', name: 'صفحه نمایش', type: 'text' },
  ];
  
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
  
  // Helper functions for rendering different spec types
  const renderSpecValue = (product: any, spec: any) => {
    switch (spec.type) {
      case 'price':
        return (
          <div className="font-bold text-primary">
            {product.price.toLocaleString()} تومان
            {product.discountPrice && (
              <div className="text-xs text-gray-500 line-through">
                {product.discountPrice.toLocaleString()} تومان
              </div>
            )}
          </div>
        );
      case 'rating':
        return (
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        );
      case 'boolean':
        return product[spec.id] ? (
          <Check className="h-5 w-5 text-green-500 mx-auto" />
        ) : (
          <Minus className="h-5 w-5 text-gray-300 mx-auto" />
        );
      default:
        // Mock data for specs that don't exist in our data model
        const mockData = {
          brand: ['اپل', 'سامسونگ', 'شیائومی', 'هواوی'],
          model: ['iPhone 13', 'Galaxy S21', 'Mi 11', 'P40 Pro'],
          color: ['مشکی', 'سفید', 'آبی', 'قرمز'],
          warranty: ['۱۸ ماه', '۲۴ ماه', '۱۲ ماه', '۶ ماه'],
          memory: ['128GB', '256GB', '64GB', '512GB'],
          ram: ['8GB', '6GB', '4GB', '12GB'],
          camera: ['48MP', '64MP', '12MP', '108MP'],
          battery: ['5000mAh', '4500mAh', '4000mAh', '3500mAh'],
          display: ['6.1 اینچ OLED', '6.4 اینچ AMOLED', '6.7 اینچ LCD', '6.2 اینچ OLED'],
        };
        return mockData[spec.id as keyof typeof mockData]?.[product.id % 4] || '-';
    }
  };

  if (comparableProducts.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto py-8 px-4">
          <div className="mb-6">
            <Link to="/" className="flex items-center text-gray-500 hover:text-primary">
              <ArrowLeft className="h-4 w-4 mr-1" />
              <span>بازگشت به صفحه اصلی</span>
            </Link>
          </div>
          
          <Card>
            <CardContent className="py-8 text-center">
              <h2 className="text-xl font-medium mb-2">محصولی برای مقایسه یافت نشد</h2>
              <p className="text-gray-500 mb-4">
                محصولات انتخابی شما یا وجود ندارند یا از دسته‌های متفاوت هستند و قابل مقایسه نیستند.
              </p>
              <Button asChild>
                <Link to="/">مشاهده محصولات</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link to="/" className="flex items-center text-gray-500 hover:text-primary">
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span>بازگشت به صفحه اصلی</span>
          </Link>
        </div>
        
        <h1 className="text-2xl font-bold mb-8 text-center">مقایسه محصولات</h1>
        
        <div className="bg-white rounded-lg shadow-sm overflow-auto">
          <div className="sticky top-0 z-10 bg-white p-4 border-b grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {comparableProducts.map((product) => (
              <div key={product.id} className="text-center">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-32 h-32 object-contain mx-auto"
                  />
                  
                  {product.discountPercentage && (
                    <Badge className="absolute top-0 right-0 bg-red-500">
                      {product.discountPercentage}٪-
                    </Badge>
                  )}
                  
                  {product.isNew && (
                    <Badge className="absolute top-0 left-0 bg-blue-500">
                      جدید
                    </Badge>
                  )}
                </div>
                
                <h3 className="font-medium mt-4 text-sm md:text-base line-clamp-2 h-12">
                  {product.name}
                </h3>
                
                <div className="flex justify-center gap-2 mt-4">
                  <Button variant="outline" size="sm" onClick={() => handleToggleFavorite(product.id)}>
                    <Heart className={`h-4 w-4 ${product.isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/product/${product.id}`}>مشاهده</Link>
                  </Button>
                  <Button size="sm" className="gap-1">
                    <ShoppingCart className="h-4 w-4" />
                    <span className="sr-only md:not-sr-only">افزودن</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
          
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="w-48">مشخصات</TableHead>
                {comparableProducts.map((product) => (
                  <TableHead key={product.id}></TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {allSpecs.map((spec) => (
                <TableRow key={spec.id}>
                  <TableCell className="font-medium bg-gray-50">{spec.name}</TableCell>
                  {comparableProducts.map((product) => (
                    <TableCell key={product.id}>
                      {renderSpecValue(product, spec)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProductsComparePage;
