
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeartOff, Search, ShoppingCart } from 'lucide-react';
import { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';
import { isMockProduct } from '@/lib/mock-guard';


interface FavoriteProductCardProps {
  product: Product;
  handleToggleFavorite: (product: Product) => void;
  handleToggleCompare: (productId: number) => void;
  isSelected: boolean;
  viewType: 'grid' | 'list';
}

const FavoriteProductCard: React.FC<FavoriteProductCardProps> = ({
  product,
  handleToggleFavorite,
  handleToggleCompare,
  isSelected,
  viewType
}) => {
  if (isMockProduct(product)) return null;

  if (viewType === 'list') {
    return (
      <Card className="overflow-hidden group transition-all duration-300 hover:shadow-md">
        <div className="flex flex-col md:flex-row">
          <div className="relative h-48 md:w-48 bg-gray-100">
            <img 
              src={toImageSrc(product.image)} 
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
          </div>
          
          <CardContent className="flex flex-col flex-grow p-4">
            <div className="mb-2">
              <Link 
                to={`/product/${product.id}`}
                className="font-medium text-lg hover:text-primary transition-colors"
              >
                {product.name}
              </Link>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {product.description || "توضیحات محصول در دسترس نیست."}
              </p>
            </div>
            
            <div className="mt-auto flex justify-between items-center pt-4">
              <div>
                <div className="font-bold text-primary text-lg">
                  {product.price.toLocaleString()} تومان
                </div>
                {product.discountPrice && (
                  <div className="text-sm text-gray-500 line-through">
                    {product.discountPrice.toLocaleString()} تومان
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button variant="default" size="sm" asChild>
                  <Link to={`/product/${product.id}`}>مشاهده</Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-9 w-9" 
                  onClick={() => handleToggleFavorite(product)}
                >
                  <HeartOff className="h-4 w-4 text-red-500" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className={cn("h-9 w-9", isSelected ? 'bg-primary/10' : '')}
                  onClick={() => handleToggleCompare(product.id)}
                >
                  <Search className={cn("h-4 w-4", isSelected ? 'text-primary' : 'text-gray-500')} />
                </Button>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden group transition-all duration-300 hover:shadow-md">
      <div className="relative h-48 bg-gray-100">
        <img 
          src={toImageSrc(product.image)} 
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
              className={cn("h-8 w-8", isSelected ? 'bg-primary/10' : '')}
              onClick={() => handleToggleCompare(product.id)}
            >
              <Search className={cn("h-4 w-4", isSelected ? 'text-primary' : 'text-gray-500')} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FavoriteProductCard;
