
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { useBasketStore } from '@/store/basketStore';import { toImageSrc } from '@/lib/base64';


interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'special';
  onToggleFavorite?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'default', onToggleFavorite }) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const addToBasket = useBasketStore((state) => state.addItem);
  const isDiscount = product.discountPrice && product.discountPrice < product.price;
  
  const handleAddToBasket = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToBasket(product, 1);
    
    toast({
      title: "محصول به سبد خرید اضافه شد",
      description: `${product.name} با موفقیت به سبد خرید افزوده شد.`,
    });
  };
  
  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(product);
    }
  };
  
  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/compare?ids=${product.id}`);
  };
  
  return (
    <article
      itemScope
      itemType="https://schema.org/Product"
      className={cn(
        "product-card group relative flex flex-col rounded-xl overflow-hidden transition-all duration-300",
        "bg-white shadow-sm hover:shadow-xl hover:translate-y-[-5px]",
        variant === 'special' ? "border-2 border-primary/20" : "border border-gray-100"
      )}
    >
      <meta itemProp="sku" content={String(product.id)} />
      <meta itemProp="category" content={product.category} />
      {product.brand && <meta itemProp="brand" content={product.brand} />}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Link to={`/product/${product.id}`} aria-label={product.name}>
          <img
            src={toImageSrc(product.image)}
            alt={`${product.name}${product.brand ? ` - ${product.brand}` : ''} - خرید از ShopHub`}
            loading="lazy"
            itemProp="image"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </Link>
        
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {product.isNew && (
            <span className="inline-block bg-primary text-white text-xs px-3 py-1 rounded-full shadow-sm">جدید</span>
          )}
          {isDiscount && product.discountPercentage && (
            <span className="inline-block bg-red-500 text-white text-xs px-3 py-1 rounded-full shadow-sm">
              {product.discountPercentage}٪-
            </span>
          )}
        </div>
        
        <Button 
          variant="outline"
          size="icon"
          className="absolute top-3 left-3 h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm"
          onClick={handleToggleFavorite}
        >
          <Heart className={cn(
            "h-4 w-4 transition-colors",
            product.isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
          )} />
        </Button>
      </div>
      
      <div className="p-5 flex flex-col flex-grow space-y-3">
        <Link
          to={`/product/${product.id}`}
          className="text-sm font-medium line-clamp-2 hover:text-primary transition-colors text-right"
        >
          <h3 itemProp="name" className="text-sm font-medium">{product.name}</h3>
        </Link>

        <div className="flex items-center justify-between mt-auto pt-3">
          <div
            className="flex items-center gap-1"
            itemProp="aggregateRating"
            itemScope
            itemType="https://schema.org/AggregateRating"
          >
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span className="text-xs text-gray-600" itemProp="ratingValue">{product.rating}</span>
            <meta itemProp="reviewCount" content={String(product.reviewCount ?? 10)} />
          </div>

          <div
            className="text-left"
            itemProp="offers"
            itemScope
            itemType="https://schema.org/Offer"
          >
            <meta itemProp="priceCurrency" content="IRR" />
            <meta itemProp="price" content={String(product.discountPrice ?? product.price)} />
            <link itemProp="availability" href="https://schema.org/InStock" />
            {isDiscount ? (
              <div className="space-y-1">
                <span className="text-sm font-bold block text-primary">
                  {product.discountPrice?.toLocaleString()} تومان
                </span>
                <span className="text-xs text-gray-500 line-through block">
                  {product.price.toLocaleString()} تومان
                </span>
              </div>
            ) : (
              <span className="text-sm font-bold text-gray-800">
                {product.price.toLocaleString()} تومان
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="product-actions absolute inset-x-0 -bottom-14 bg-gradient-to-r from-primary/90 to-secondary/90 text-white py-3 opacity-0 transition-all duration-300 group-hover:bottom-0 group-hover:opacity-100 shadow-lg flex justify-between items-center px-4">
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 hover:text-white p-2"
          onClick={handleAddToBasket}
        >
          <ShoppingCart className="h-5 w-5" />
        </Button>
        <Link
          to={`/product/${product.id}`}
          className="text-sm font-medium"
        >
          مشاهده محصول
        </Link>
      </div>
    </article>
  );
};

export default ProductCard;
