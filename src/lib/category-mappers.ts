/**
 * Maps API DTOs (which may carry base64 image payloads) into the shapes
 * used by the UI components. Image fields are normalized through
 * `toImageSrc` so consumers can render them directly as <img src>.
 */
import { toImageSrc } from "@/lib/base64";
import type {
  ApiProduct,
  ApiHeroBanner,
  ApiPromoBanner,
  ApiCategory,
} from "@/lib/api";
import type { Product } from "@/types/product";

export const mapApiProduct = (p: ApiProduct): Product => {
  const extraRaw = [
    ...(p.additionalImagesBase64 ?? []),
    ...(p.additionalImageUrls ?? []),
    ...(p.images ?? []),
  ];
  const additionalImages = extraRaw
    .map((v) => toImageSrc(v, p.mimeType ?? "image/png"))
    .filter(Boolean);

  return {
    id: p.id,
    name: p.name,
    price: p.price,
    discountPrice: p.discountPrice,
    discountPercentage: p.discountPercentage,
    originalPrice: p.originalPrice,
    discount: p.discount,
    image: toImageSrc(p.imageBase64 ?? p.imageUrl, p.mimeType ?? "image/png"),
    additionalImages: additionalImages.length ? additionalImages : undefined,
    rating: p.rating,
    reviewCount: p.reviewCount,
    category: p.category,
    isFavorite: p.isFavorite,
    isNew: p.isNew,
    badge: p.badge,
    description: p.description,
    features: p.features,
    specifications: p.specifications,
    brand: p.brand,
  };
};

export const mapApiHeroBanner = (b: ApiHeroBanner) => ({
  id: b.id,
  title: b.title,
  description: b.description,
  link: b.link ?? "/",
  imageUrl: toImageSrc(b.imageBase64 ?? b.imageUrl, b.mimeType ?? "image/jpeg"),
});

export const mapApiPromoBanner = (b: ApiPromoBanner) => ({
  id: b.id,
  title: b.title,
  description: b.description,
  link: b.link ?? "/",
  imageUrl: toImageSrc(b.imageBase64 ?? b.imageUrl, b.mimeType ?? "image/jpeg"),
  position: b.position,
  backgroundColor: b.backgroundColor,
});

export const mapApiCategory = (c: ApiCategory) => ({
  id: c.id,
  name: c.name,
  link: c.link ?? "/",
  imageUrl: toImageSrc(c.imageBase64 ?? c.imageUrl, c.mimeType ?? "image/png"),
  color: c.color,
});
