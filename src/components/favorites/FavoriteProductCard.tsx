
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeartOff, Search, ShoppingCart } from 'lucide-react';
import { Product } from '@/types/product';

interface FavoriteProductCardProps {
  product: Product;
  handleToggleFavorite: (product: Product) => void;
  handleToggleCompare: (productId: number) => void;
  isSelected: boolean;
}

const FavoriteProductCard: React.FC<FavoriteProductCardProps> = ({
  product,
  handleToggleFavorite,
  handleToggleCompare,
  isSelected
}) => {
  return (
    <Card className="overflow-hidden group transition-all duration-300 hover:shadow-md">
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
              className={`h-8 w-8 ${isSelected ? 'bg-primary/10' : ''}`}
              onClick={() => handleToggleCompare(product.id)}
            >
              <Search className={`h-4 w-4 ${isSelected ? 'text-primary' : 'text-gray-500'}`} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FavoriteProductCard;
