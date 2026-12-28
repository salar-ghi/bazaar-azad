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
  fetchProductDetailById,
  fetchImagesByProductId,
  fetchAttributesByProductId,
  fetchProductAttributeValues,
  fetchCategoryAttributes,
  fetchDimensionsByProductId,
  fetchReviewsByProductId,
  fetchStockByProductId,
  fetchVariantsByProductId,
  fetchUnitPricesByProductId,
  fetchProductContentBlocks,
  type ApiProductImage,
  type ApiProductAttribute,
  type ApiProductReview,
  type ApiProductStock,
  type ApiProductDimensions,
  type ApiProductVariant,
  type ApiProductUnitPrice,
} from "@/lib/api";
import { toImageSrc } from "@/lib/base64";
import {
  extractAttributeValueDisplay,
  mapApiProduct,
  normalizeContentBlocks,
  normalizeProductVariants,
} from "@/lib/category-mappers";
import { resolveAttributeValuesToSpecs } from "@/lib/filters/engine";
import type {
  Product,
  ProductAttributeValue,
  ProductContentBlock,
  ProductVariant,
} from "@/types/product";

export interface FullProductData {
  product: Product;
  images: ApiProductImage[];
  attributes: ApiProductAttribute[];
  reviews: ApiProductReview[];
  stock: ApiProductStock | null;
  dimensions: ApiProductDimensions | null;
  variants: ProductVariant[];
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

  // Primary source: the aggregated `products/{id}/detail` endpoint.
  const detail = await safe(fetchProductDetailById(id, signal), null as any);
  const apiProduct = detail ?? (await fetchProductById(id, signal));

  const detailImages: ApiProductImage[] = Array.isArray(detail?.images)
    ? (detail!.images as unknown as any[])
        .map((img: any, idx: number): ApiProductImage => {
          if (typeof img === "string") {
            return {
              id: idx,
              productId,
              imageBase64: img,
              isPrimary: idx === 0 && !detail?.coverImage,
            };
          }
          return {
            id: img?.id ?? idx,
            productId,
            imageBase64: img?.imageBase64 ?? img?.image ?? img?.url,
            imageUrl: img?.imageUrl,
            mimeType: img?.mimeType,
            isPrimary: img?.isPrimary,
            altText: img?.altText,
          };
        })
        .filter((i) => Boolean(i.imageBase64 || i.imageUrl))
    : [];

  const detailAttributes: ApiProductAttribute[] = [
    ...(detail?.attributes ?? []),
    ...(detail?.attributeValues ?? []),
  ] as ApiProductAttribute[];

  const needsFallback = !detail;

  // When the aggregated `/products/{id}/detail` endpoint succeeded, trust its
  // payload instead of firing up to 5 redundant sequential fallback HTTP calls
  // for products that legitimately have empty reviews, dimensions, or galleries.
  const [
    images,
    attributes,
    reviews,
    stockRaw,
    dimensionsRaw,
    variants,
    unitPrices,
    contentBlocksRaw,
  ] = await Promise.all([
    !needsFallback || detailImages.length
      ? Promise.resolve(detailImages)
      : safe(fetchImagesByProductId(productId, signal), [] as ApiProductImage[]),
    !needsFallback || detailAttributes.length
      ? Promise.resolve(detailAttributes)
      : safe(
          fetchAttributesByProductId(productId, signal),
          [] as ApiProductAttribute[],
        ),
    !needsFallback
      ? Promise.resolve((detail?.reviews ?? []) as ApiProductReview[])
      : safe(fetchReviewsByProductId(productId, signal), [] as ApiProductReview[]),
    !needsFallback
      ? Promise.resolve(
          (detail?.stock ??
            (detail?.stockQuantity != null
              ? {
                  id: 0,
                  productId,
                  quantity: detail.stockQuantity as number,
                }
              : null)) as ApiProductStock | null,
        )
      : safe(
          fetchStockByProductId(productId, signal),
          null as unknown as ApiProductStock | ApiProductStock[],
        ),
    !needsFallback
      ? Promise.resolve((detail?.dimensions ?? null) as ApiProductDimensions | null)
      : safe(
          fetchDimensionsByProductId(productId, signal),
          null as unknown as ApiProductDimensions | ApiProductDimensions[],
        ),
    detail?.variants
      ? Promise.resolve(detail.variants)
      : needsFallback
      ? safe(fetchVariantsByProductId(productId, signal), [] as ApiProductVariant[])
      : Promise.resolve([] as ApiProductVariant[]),
    detail?.unitPrices
      ? Promise.resolve(detail.unitPrices)
      : needsFallback
      ? safe(
          fetchUnitPricesByProductId(productId, signal),
          [] as ApiProductUnitPrice[],
        )
      : Promise.resolve([] as ApiProductUnitPrice[]),
    needsFallback && !((apiProduct as any)?.contentBlocks?.length)
      ? safe(fetchProductContentBlocks(productId, signal), [] as ProductContentBlock[])
      : Promise.resolve([] as ProductContentBlock[]),
  ]);


  // Merge everything into the Product shape used by the UI.
  const mapped = mapApiProduct(apiProduct);

  // ---- Gallery images ------------------------------------------------------
  const primary = images.find((i) => i.isPrimary) ?? images[0];
  const primarySrcRaw = primary
    ? toImageSrc(primary.imageBase64 ?? primary.imageUrl, primary.mimeType ?? "image/png")
    : "";
  // Never let an empty / placeholder image endpoint override the coverImage
  // that already came back with the product payload — and vice versa.
  const mappedIsPlaceholder = !mapped.image || mapped.image.startsWith("/placeholder");
  const primarySrc =
    primarySrcRaw && !primarySrcRaw.startsWith("/placeholder")
      ? primarySrcRaw
      : mapped.image;

  const gallery = images
    .filter((i) => i !== primary)
    .map((i) => toImageSrc(i.imageBase64 ?? i.imageUrl, i.mimeType ?? "image/png"))
    .filter((v) => Boolean(v) && !v.startsWith("/placeholder"));

  const allImages = [
    ...(mappedIsPlaceholder ? [] : [mapped.image]),
    ...(mapped.additionalImages ?? []),
    ...gallery,
  ].filter((v, idx, arr) => v && !v.startsWith("/placeholder") && arr.indexOf(v) === idx);

  const finalPrimary =
    primarySrc && !primarySrc.startsWith("/placeholder")
      ? primarySrc
      : allImages[0] ?? mapped.image;

  const additionalImages = allImages.filter((v) => v !== finalPrimary);


  // ---- Specifications (attributes + store-panel typed EAV option labels) ---
  const specifications: Record<string, string> = { ...(mapped.specifications ?? {}) };
  attributes.forEach((a: any) => {
    const label = a?.name || a?.attributeName || a?.key || a?.attributeCode;
    const display = extractAttributeValueDisplay(a);
    if (label && display !== undefined) specifications[String(label)] = display;
  });

  // Resolve store-panel EAV attributeValues (Select/MultiSelect option IDs & units)
  let resolvedAttributeValues: ProductAttributeValue[] | undefined = mapped.attributeValues;
  if (!resolvedAttributeValues?.length && needsFallback) {
    const remoteValues = await safe(
      fetchProductAttributeValues(productId, signal),
      [] as ProductAttributeValue[],
    );
    if (remoteValues.length) resolvedAttributeValues = remoteValues;
  }

  // When `/products/{id}/detail` succeeds, trust its payload completely (zero
  // extra calls to `/category-attributes`). Only resolve EAV option definitions
  // during fallback mode when `/detail` was unavailable.
  const hasDetailAttributes =
    Array.isArray(detail?.attributes) && detail.attributes.length > 0;
  const needsOptionLookup =
    needsFallback &&
    !hasDetailAttributes &&
    Boolean(
      resolvedAttributeValues?.some(
        (av) =>
          av.attributeOptionId != null ||
          (av.attributeOptionIds && av.attributeOptionIds.length > 0) ||
          av.intValue != null ||
          av.decimalValue != null ||
          !av.attributeName,
      ),
    );

  if (needsOptionLookup && (mapped.categoryId || mapped.category)) {
    const catDefs = await safe(
      fetchCategoryAttributes(mapped.category || String(mapped.categoryId ?? ""), signal, mapped.categoryId),
      [],
    );
    const resolvedSpecs = resolveAttributeValuesToSpecs(resolvedAttributeValues, catDefs);
    Object.assign(specifications, resolvedSpecs);
  }

  // Normalize variants (supports both store-panel structured variants and legacy flat variants)
  const normalizedVariants = normalizeProductVariants(
    variants?.length ? variants : mapped.variants,
  );

  // Fold physical dimensions into the specification table when present.
  const dimensions = firstOrNull(dimensionsRaw);
  if (dimensions) {
    if (dimensions.length != null && dimensions.length > 0)
      specifications["طول"] = `${dimensions.length} ${dimensions.unit ?? ""}`.trim();
    if (dimensions.width != null && dimensions.width > 0)
      specifications["عرض"] = `${dimensions.width} ${dimensions.unit ?? ""}`.trim();
    if (dimensions.height != null && dimensions.height > 0)
      specifications["ارتفاع"] = `${dimensions.height} ${dimensions.unit ?? ""}`.trim();
    if (dimensions.weight != null && dimensions.weight > 0)
      specifications["وزن"] = `${dimensions.weight} ${dimensions.unit ?? "kg"}`.trim();
  }

  // ---- Rating aggregate from real reviews ---------------------------------
  const ratingAvg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length
      : mapped.rating;

  const stock = firstOrNull(stockRaw);

  const fallbackBlocks = normalizeContentBlocks(contentBlocksRaw);
  const contentBlocks = mapped.contentBlocks?.length
    ? mapped.contentBlocks
    : fallbackBlocks.length
    ? fallbackBlocks
    : undefined;
  const hasIntroduction = Boolean(mapped.hasIntroduction || contentBlocks?.length);
  const introSummary =
    mapped.introSummary || contentBlocks?.find((b) => b.text)?.text?.slice(0, 160);

  const fallbackWarranty =
    !mapped.warrantyLabel && specifications["گارانتی"]
      ? specifications["گارانتی"].includes("گارانتی")
        ? specifications["گارانتی"]
        : `گارانتی ${specifications["گارانتی"]}`
      : undefined;

  const product: Product = {
    ...mapped,
    warrantyLabel: mapped.warrantyLabel ?? fallbackWarranty,
    warrantyName: mapped.warrantyName ?? specifications["گارانتی"],
    image: finalPrimary || mapped.image,
    additionalImages: additionalImages.length ? additionalImages : mapped.additionalImages,

    specifications:
      Object.keys(specifications).length > 0 ? specifications : mapped.specifications,
    attributeValues: resolvedAttributeValues ?? mapped.attributeValues,
    variants: normalizedVariants.length ? normalizedVariants : mapped.variants,
    contentBlocks,
    hasIntroduction,
    introSummary: introSummary || undefined,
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
    variants: normalizedVariants,
    unitPrices,
  };
}
