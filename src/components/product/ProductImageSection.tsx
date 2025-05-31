
import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Maximize2 } from 'lucide-react';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import { Product } from '@/types/product';

interface ProductImageSectionProps {
  product: Product;
}

const ProductImageSection: React.FC<ProductImageSectionProps> = ({ product }) => {
  return (
    <div className="lg:col-span-5">
      <div className="sticky top-4">
        <Dialog>
          <DialogTrigger asChild>
            <Button 
              variant="outline" 
              size="icon" 
              className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white shadow-lg"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl w-full p-0">
            <div className="p-6">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
            </div>
          </DialogContent>
        </Dialog>
        <ProductImageGallery mainImage={product.image} productName={product.name} />
      </div>
    </div>
  );
};

export default ProductImageSection;
