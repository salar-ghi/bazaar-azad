
import React from 'react';
import { Product } from '@/types/product';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';import { toImageSrc } from '@/lib/base64';


interface CompareProductHeaderProps {
  product: Product;
  handleToggleFavorite: (productId: number) => void;
}

const CompareProductHeader: React.FC<CompareProductHeaderProps> = ({ product, handleToggleFavorite }) => {
  return (
    <div className="text-center">
      <div className="relative">
        <img 
          src={toImageSrc(product.image)} 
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
  );
};

export default CompareProductHeader;
