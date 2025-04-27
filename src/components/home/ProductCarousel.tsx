
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Star, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  image: string;
  rating: number;
  category: string;
  isFavorite?: boolean;
  isNew?: boolean;
}

interface ProductCarouselProps {
  title: string;
  viewAllLink: string;
  products: Product[];
  variant?: 'default' | 'special';
}

const ProductCard: React.FC<{ product: Product; variant?: 'default' | 'special' }> = ({ product, variant = 'default' }) => {
  const isDiscount = product.discountPrice && product.discountPrice < product.price;
  
  return (
    <div className={cn(
      "product-card relative flex flex-col h-full",
      variant === 'special' && "border border-primary/20"
    )}>
      {/* Image container */}
      <div className="relative overflow-hidden aspect-square">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" 
        />
        
        {/* Badges */}
        <div className="absolute top-2 right-2 flex flex-col gap-2">
          {product.isNew && (
            <span className="inline-block bg-primary text-white text-xs px-2 py-1 rounded">جدید</span>
          )}
          {isDiscount && product.discountPercentage && (
            <span className="inline-block bg-secondary text-white text-xs px-2 py-1 rounded">
              {product.discountPercentage}٪-
            </span>
          )}
        </div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-2 left-2 h-7 w-7 bg-white/80 hover:bg-white rounded-full shadow-sm"
        >
          <Heart className={`h-4 w-4 ${product.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
        </Button>
      </div>
      
      {/* Content */}
      <div className="p-3 flex flex-col flex-grow">
        <Link to={`/product/${product.id}`} className="text-sm font-medium line-clamp-2 mb-1 text-right">
          {product.name}
        </Link>
        
        <div className="flex items-center mt-auto justify-between">
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 ml-1" />
            <span className="text-xs text-gray-600">{product.rating}</span>
          </div>
          
          <div className="text-left">
            {isDiscount ? (
              <>
                <span className="text-sm font-bold block text-primary">
                  {product.discountPrice?.toLocaleString()} تومان
                </span>
                <span className="text-xs text-gray-500 line-through block">
                  {product.price.toLocaleString()} تومان
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-gray-800">
                {product.price.toLocaleString()} تومان
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="quick-view rounded-b-lg">
        مشاهده سریع
      </div>
    </div>
  );
};

const ProductCarousel: React.FC<ProductCarouselProps> = ({ title, viewAllLink, products, variant = 'default' }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -250, behavior: 'smooth' });
    }
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 250, behavior: 'smooth' });
    }
  };

  return (
    <div className={cn(
      "pb-8",
      variant === 'special' && "bg-gradient-to-r from-primary/5 to-secondary/5 py-6 rounded-lg"
    )}>
      <div className="container mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <Button onClick={scrollRight} variant="outline" size="icon" className="h-8 w-8 ml-1">
              <ChevronRight className="h-5 w-5" />
            </Button>
            <Button onClick={scrollLeft} variant="outline" size="icon" className="h-8 w-8">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex items-center">
            <h2 className="text-xl font-bold">{title}</h2>
            {variant === 'special' && (
              <span className="inline-block bg-primary text-white text-xs px-3 py-1 rounded-full mr-2">ویژه</span>
            )}
          </div>
          
          <Link to={viewAllLink} className="text-sm text-primary hover:text-primary/80">
            مشاهده همه
          </Link>
        </div>
        
        <div 
          ref={scrollContainerRef}
          className="flex overflow-x-auto pb-4 gap-4 scrollbar-none"
          style={{ direction: 'ltr' }}
        >
          {/* Flip items for RTL scroll */}
          <div className="flex flex-row-reverse w-full gap-4" style={{ direction: 'rtl' }}>
            {products.map(product => (
              <div key={product.id} className="min-w-[220px] max-w-[220px]">
                <ProductCard product={product} variant={variant} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCarousel;
