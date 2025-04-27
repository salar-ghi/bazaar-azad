
import React, { useState } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';

interface ProductImageGalleryProps {
  mainImage: string;
  productName: string;
}

const ProductImageGallery = ({ mainImage, productName }: ProductImageGalleryProps) => {
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div className="space-y-5">
      <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 border">
        <img 
          src={mainImage} 
          alt={productName}
          className="w-full h-full object-contain p-6"
        />
      </div>
      <Carousel>
        <CarouselContent>
          {[...Array(4)].map((_, i) => (
            <CarouselItem key={i} className="basis-1/4 md:basis-1/4">
              <div 
                className={cn(
                  "aspect-square rounded-lg overflow-hidden bg-gray-50 cursor-pointer border",
                  selectedImage === i && "ring-2 ring-primary"
                )}
                onClick={() => setSelectedImage(i)}
              >
                <img 
                  src={mainImage} 
                  alt={`تصویر ${i + 1}`}
                  className="w-full h-full object-contain p-2"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute -left-4" />
        <CarouselNext className="absolute -right-4" />
      </Carousel>
    </div>
  );
};

export default ProductImageGallery;
