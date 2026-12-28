import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Maximize2, ChevronRight, ChevronLeft } from 'lucide-react';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import { Product } from '@/types/product';
import { toImageSrc } from '@/lib/base64';
import { cn } from '@/lib/utils';

interface ProductImageSectionProps {
  product: Product;
}

const ProductImageSection: React.FC<ProductImageSectionProps> = ({ product }) => {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  // Same de-duplicated list the gallery renders, so the lightbox can page
  // through every real image instead of only the cover.
  const images = useMemo(() => {
    const list = [product.image, ...(product.additionalImages ?? [])]
      .map((img) => toImageSrc(img))
      .filter((src) => Boolean(src) && !src.startsWith('/placeholder'));
    const unique = Array.from(new Set(list));
    return unique.length > 0 ? unique : ['/placeholder.svg'];
  }, [product.image, product.additionalImages]);

  const next = useCallback(
    () => setIndex((i) => (i + 1) % images.length),
    [images.length],
  );
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );

  // Arrow keys page through the lightbox without closing it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') next();
      if (e.key === 'ArrowRight') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, next, prev]);

  return (
    <div className="relative">
      <div className="sticky top-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setOpen(true)}
          className="absolute top-3 right-14 z-20 h-9 w-9 rounded-full bg-white/90 hover:bg-white shadow-lg border-0"
          aria-label="مشاهده تصویر بزرگ"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent dir="rtl" className="max-w-4xl w-[95vw] p-0">
            <div className="relative p-4 md:p-6">
              <img
                src={images[Math.min(index, images.length - 1)]}
                alt={`${product.name} - تصویر ${index + 1}`}
                className="w-full h-auto max-h-[75vh] object-contain rounded-lg select-none"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
                }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="تصویر قبلی"
                    className="absolute top-1/2 right-6 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center transition"
                  >
                    <ChevronRight className="h-5 w-5 text-gray-800" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="تصویر بعدی"
                    className="absolute top-1/2 left-6 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center transition"
                  >
                    <ChevronLeft className="h-5 w-5 text-gray-800" />
                  </button>

                  {/* Thumbnails / dots */}
                  <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                    {images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-label={`تصویر ${i + 1}`}
                        className={cn(
                          'h-12 w-12 rounded-lg overflow-hidden border bg-white transition',
                          i === index
                            ? 'ring-2 ring-primary border-primary'
                            : 'border-gray-200 opacity-70 hover:opacity-100',
                        )}
                      >
                        <img
                          src={img}
                          alt={`${product.name} - تصویر کوچک ${i + 1}`}
                          width={48}
                          height={48}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain p-1"
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <ProductImageGallery
          mainImage={product.image}
          productName={product.name}
          additionalImages={product.additionalImages}
          onImageClick={(i) => {
            setIndex(i);
            setOpen(true);
          }}
        />
      </div>
    </div>
  );
};

export default ProductImageSection;
