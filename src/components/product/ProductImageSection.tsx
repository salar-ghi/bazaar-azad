
import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Maximize2 } from 'lucide-react';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import { Product } from '@/types/product';
import { toImageSrc } from '@/lib/base64';

interface ProductImageSectionProps {
  product: Product;
}

const ProductImageSection: React.FC<ProductImageSectionProps> = ({ product }) => {
  return (
    <div className="relative">
      <div className="sticky top-4">
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="absolute top-4 right-16 z-20 h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg border-0"
              aria-label="مشاهده تصویر بزرگ"
            >
              <Maximize2 className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl w-[95vw] p-0">
            <div className="p-4 md:p-6">
              <img
                src={toImageSrc(product.image)}
                alt={product.name}
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
            </div>
          </DialogContent>
        </Dialog>
        <ProductImageGallery
          mainImage={product.image}
          productName={product.name}
          additionalImages={product.additionalImages}
        />
      </div>
    </div>
  );
};

export default ProductImageSection;
