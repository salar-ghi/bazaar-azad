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

export const mapApiProduct = (p: ApiProduct & Record<string, any>): Product => {
  // Backend responses vary:
  //   - legacy: imageBase64 / imageUrl / additionalImages*
  //   - current ProductController: coverImage + images[] (relative webp paths)
  const rawImages: (string | undefined)[] = [
    (p as any).coverImage,
    ...((p.images as string[] | undefined) ?? []),
    ...(p.additionalImagesBase64 ?? []),
    ...(p.additionalImageUrls ?? []),
    p.imageBase64,
    p.imageUrl,
  ];
  const seen = new Set<string>();
  const gallery = rawImages
    .filter((v): v is string => Boolean(v))
    .map((v) => toImageSrc(v, p.mimeType ?? "image/png"))
    .filter((v) => {
      if (!v || seen.has(v)) return false;
      seen.add(v);
      return true;
    });

  const image = gallery[0] ?? toImageSrc(undefined);
  const additionalImages = gallery.slice(1);

  // Price: prefer explicit `price`, then first entry of backend `prices[]`.
  const priceArr = (p as any).prices as Array<{ amount?: number }> | undefined;
  const price =
    typeof p.price === "number" && p.price > 0
      ? p.price
      : Number(priceArr?.[0]?.amount ?? 0);

  // Category / brand — backend sends `categoryName` / `brandName`.
  const category = (p.category ?? (p as any).categoryName ?? "") as string;
  const brand = p.brand ?? (p as any).brandName;

  // Specifications: fold in backend `attributes[]` + supplier info.
  const specifications: Record<string, string> = { ...(p.specifications ?? {}) };
  const attrs = (p as any).attributes as Array<any> | undefined;
  if (Array.isArray(attrs)) {
    attrs.forEach((a) => {
      const key = a?.key ?? a?.name;
      if (key) specifications[key] = String(a.value ?? "");
    });
  }
  if ((p as any).supplierName) {
    specifications["تأمین‌کننده"] = String((p as any).supplierName);
  }

  return {
    id: p.id,
    name: p.name,
    price,
    discountPrice: p.discountPrice,
    discountPercentage: p.discountPercentage,
    originalPrice: p.originalPrice,
    discount: p.discount,
    image,
    additionalImages: additionalImages.length ? additionalImages : undefined,
    rating: typeof p.rating === "number" ? p.rating : 0,
    reviewCount: p.reviewCount,
    category,
    categoryId: (p as any).categoryId,
    isFavorite: p.isFavorite,
    isNew: p.isNew,
    badge: p.badge,
    description: p.description,
    features: p.features,
    specifications:
      Object.keys(specifications).length > 0 ? specifications : undefined,
    brand,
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
