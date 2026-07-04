
import React, { useState } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { toImageSrc } from '@/lib/base64';

interface ProductImageGalleryProps {
  mainImage: string;
  productName: string;
  additionalImages?: string[];
}

const ProductImageGallery = ({ mainImage, productName, additionalImages = [] }: ProductImageGalleryProps) => {
  const [selectedImage, setSelectedImage] = useState(0);
  
  // Use the provided images or create placeholders
  const rawImages = additionalImages.length > 0
    ? [mainImage, ...additionalImages]
    : [mainImage, mainImage, mainImage, mainImage];
  const images = rawImages.map((img) => toImageSrc(img));

  return (
    <div className="space-y-6">
      <div className="aspect-square rounded-2xl overflow-hidden bg-white border shadow-sm hover:shadow-md transition-shadow duration-300">
        <img 
          src={images[selectedImage]} 
          alt={productName}
          className="w-full h-full object-contain p-6"
        />
      </div>
      <Carousel className="w-full">
        <CarouselContent>
          {images.map((image, i) => (
            <CarouselItem key={i} className="basis-1/4 md:basis-1/4">
              <div 
                className={cn(
                  "aspect-square rounded-lg overflow-hidden cursor-pointer border transition-all duration-300",
                  selectedImage === i 
                    ? "ring-2 ring-primary shadow-md scale-105" 
                    : "hover:ring-1 hover:ring-primary/50 hover:scale-[1.03]"
                )}
                onClick={() => setSelectedImage(i)}
              >
                <img 
                  src={image} 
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
