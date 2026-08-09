/**
 * Aggregates all product-related endpoints from the backend
 * (`ProductController`) into a single, fully-populated `Product` object
 * for the product details page.
 *
 * All sub-resource calls run in parallel and are optional — if any single
 * endpoint fails (e.g. reviews aren't populated for a product) the base
 * product still resolves.
 */
import {
  fetchProductById,
  fetchImagesByProductId,
  fetchAttributesByProductId,
  fetchDimensionsByProductId,
  fetchReviewsByProductId,
  fetchStockByProductId,
  fetchVariantsByProductId,
  fetchUnitPricesByProductId,
  type ApiProductImage,
  type ApiProductAttribute,
  type ApiProductReview,
  type ApiProductStock,
  type ApiProductDimensions,
  type ApiProductVariant,
  type ApiProductUnitPrice,
} from "@/lib/api";
import { toImageSrc } from "@/lib/base64";
import { mapApiProduct } from "@/lib/category-mappers";
import type { Product } from "@/types/product";

export interface FullProductData {
  product: Product;
  images: ApiProductImage[];
  attributes: ApiProductAttribute[];
  reviews: ApiProductReview[];
  stock: ApiProductStock | null;
  dimensions: ApiProductDimensions | null;
  variants: ApiProductVariant[];
  unitPrices: ApiProductUnitPrice[];
}

/** Runs a promise and swallows failure, returning `fallback`. */
async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch {
    return fallback;
  }
}

function firstOrNull<T>(v: T | T[] | null | undefined): T | null {
  if (!v) return null;
  return Array.isArray(v) ? v[0] ?? null : v;
}

export async function fetchFullProduct(
  id: number | string,
  signal?: AbortSignal,
): Promise<FullProductData> {
  const productId = Number(id);

  // Fetch the base product first (it drives the productId used elsewhere).
  const apiProduct = await fetchProductById(id, signal);

  const [
    images,
    attributes,
    reviews,
    stockRaw,
    dimensionsRaw,
    variants,
    unitPrices,
  ] = await Promise.all([
    safe(fetchImagesByProductId(productId, signal), [] as ApiProductImage[]),
    safe(
      fetchAttributesByProductId(productId, signal),
      [] as ApiProductAttribute[],
    ),
    safe(fetchReviewsByProductId(productId, signal), [] as ApiProductReview[]),
    safe(fetchStockByProductId(productId, signal), null as unknown as ApiProductStock | ApiProductStock[]),
    safe(
      fetchDimensionsByProductId(productId, signal),
      null as unknown as ApiProductDimensions | ApiProductDimensions[],
    ),
    safe(fetchVariantsByProductId(productId, signal), [] as ApiProductVariant[]),
    safe(
      fetchUnitPricesByProductId(productId, signal),
      [] as ApiProductUnitPrice[],
    ),
  ]);

  // Merge everything into the Product shape used by the UI.
  const mapped = mapApiProduct(apiProduct);

  // ---- Gallery images ------------------------------------------------------
  const primary = images.find((i) => i.isPrimary) ?? images[0];
  const primarySrcRaw = primary
    ? toImageSrc(primary.imageBase64 ?? primary.imageUrl, primary.mimeType ?? "image/png")
    : "";
  // Never let an empty / placeholder image endpoint override the coverImage
  // that already came back with the product payload.
  const primarySrc =
    primarySrcRaw && !primarySrcRaw.startsWith("/placeholder")
      ? primarySrcRaw
      : mapped.image;

  const gallery = images
    .filter((i) => i !== primary)
    .map((i) => toImageSrc(i.imageBase64 ?? i.imageUrl, i.mimeType ?? "image/png"))
    .filter((v) => Boolean(v) && !v.startsWith("/placeholder"));

  const additionalImages = [
    ...(mapped.additionalImages ?? []),
    ...gallery,
  ].filter((v, idx, arr) => v && arr.indexOf(v) === idx);

  // ---- Specifications (attributes -> label/value map) ---------------------
  const specifications: Record<string, string> = { ...(mapped.specifications ?? {}) };
  attributes.forEach((a) => {
    const label = a.name || a.key;
    if (label) specifications[String(label)] = String(a.value ?? "");
  });

  // Fold physical dimensions into the specification table when present.
  const dimensions = firstOrNull(dimensionsRaw);
  if (dimensions) {
    if (dimensions.length != null)
      specifications["طول"] = `${dimensions.length} ${dimensions.unit ?? ""}`.trim();
    if (dimensions.width != null)
      specifications["عرض"] = `${dimensions.width} ${dimensions.unit ?? ""}`.trim();
    if (dimensions.height != null)
      specifications["ارتفاع"] = `${dimensions.height} ${dimensions.unit ?? ""}`.trim();
    if (dimensions.weight != null)
      specifications["وزن"] = `${dimensions.weight} ${dimensions.unit ?? "kg"}`.trim();
  }

  // ---- Rating aggregate from real reviews ---------------------------------
  const ratingAvg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length
      : mapped.rating;

  const stock = firstOrNull(stockRaw);

  const product: Product = {
    ...mapped,
    image: primarySrc || mapped.image,
    additionalImages: additionalImages.length ? additionalImages : mapped.additionalImages,
    specifications:
      Object.keys(specifications).length > 0 ? specifications : mapped.specifications,
    rating: Number(ratingAvg.toFixed(1)),
    reviewCount: reviews.length || mapped.reviewCount,
    stockQuantity:
      (stock as any)?.quantity ?? mapped.stockQuantity,
  };

  return {
    product,
    images,
    attributes,
    reviews,
    stock,
    dimensions,
    variants,
    unitPrices,
  };
}
