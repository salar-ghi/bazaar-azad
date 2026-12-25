import React, { useMemo, useState, useEffect } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { toImageSrc } from '@/lib/base64';

interface ProductImageGalleryProps {
  mainImage: string;
  productName: string;
  additionalImages?: string[];
  /** Opens the fullscreen lightbox at the given image index */
  onImageClick?: (index: number) => void;
}

const ProductImageGallery = ({ mainImage, productName, additionalImages = [], onImageClick }: ProductImageGalleryProps) => {
  const [selectedImage, setSelectedImage] = useState(0);

  // Build a de-duplicated list of real images. Placeholders are dropped so a
  // missing cover image never hides a valid gallery picture.
  const images = useMemo(() => {
    const list = [mainImage, ...additionalImages]
      .map((img) => toImageSrc(img))
      .filter((src) => Boolean(src) && !src.startsWith('/placeholder'));
    const unique = Array.from(new Set(list));
    return unique.length > 0 ? unique : ['/placeholder.svg'];
  }, [mainImage, additionalImages]);

  useEffect(() => {
    setSelectedImage(0);
  }, [images]);

  return (
    <div className="space-y-4">
      <div
        className="aspect-square rounded-2xl overflow-hidden bg-card border border-border shadow-md ring-1 ring-black/5 hover:shadow-lg transition-shadow duration-300 cursor-zoom-in"
        onClick={() => onImageClick?.(Math.min(selectedImage, images.length - 1))}
      >
        <img
          src={images[Math.min(selectedImage, images.length - 1)]}
          alt={productName}
          width={600}
          height={600}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-contain p-6"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
          }}
        />
      </div>


      {images.length > 1 && (
        <Carousel className="w-full">
          <CarouselContent>
            {images.map((image, i) => (
              <CarouselItem key={i} className="basis-1/4 md:basis-1/4">
                <div
                  className={cn(
                    'aspect-square rounded-xl overflow-hidden cursor-pointer border border-border bg-card shadow-sm transition-all duration-300',
                    selectedImage === i
                      ? 'ring-2 ring-primary shadow-md scale-105'
                      : 'hover:ring-1 hover:ring-primary/50 hover:shadow-md hover:scale-[1.03]',
                  )}
                  onClick={() => setSelectedImage(i)}
                >
                  <img
                    src={image}
                    alt={`${productName} - تصویر ${i + 1}`}
                    width={120}
                    height={120}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain p-2"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute -left-4" />
          <CarouselNext className="absolute -right-4" />
        </Carousel>
      )}
    </div>
  );
};

export default ProductImageGallery;
