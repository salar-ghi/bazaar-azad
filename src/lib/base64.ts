/**
 * Origin (host, no `/api` suffix) of the backend serving static media
 * such as `images/products/foo.webp`. Derived from `VITE_API_BASE_URL`
 * so production and local environments resolve media against the active API host.
 */
export function resolveApiOrigin(configured?: string | null): string {
  const raw =
    arguments.length > 0
      ? configured
      : typeof import.meta !== "undefined"
        ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
            ?.VITE_API_BASE_URL
        : undefined;
  if (raw) {
    const trimmed = raw.trim();
    if (trimmed.startsWith("/")) {
      return "";
    }
    try {
      return new URL(trimmed).origin;
    } catch {
      const stripped = trimmed.replace(/\/api\/?$/i, "").replace(/\/+$/, "");
      if (stripped) return stripped;
    }
  }
  return "https://localhost:5000";
}

export const API_ORIGIN = resolveApiOrigin();

/**
 * Cleans a base64 string by removing data URI prefixes and whitespace.
 * Returns the raw base64 payload, or "" if invalid/empty.
 */
export function cleanBase64(base64String?: string | null): string {
  if (!base64String) return "";
  let cleaned = String(base64String).trim();

  if (cleaned.startsWith("data:") && cleaned.includes(",")) {
    cleaned = cleaned.split(",")[1] ?? "";
  }

  cleaned = cleaned.replace(/\s/g, "");

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
    console.error("Invalid base64 string after cleaning");
    return "";
  }

  return cleaned;
}

const IMAGE_PATH_RE = /\.(png|jpe?g|gif|webp|avif|svg|bmp)(\?.*)?$/i;

/**
 * Converts a value coming from the API into a usable <img src="..."> string.
 * Accepts:
 *   - A regular URL (https://..., http://..., blob:..., data:...)
 *   - An absolute path (/foo/bar.png) — resolved against the backend origin
 *   - A relative image path from the backend (images/products/foo.webp) — prefixed
 *   - A raw base64 payload
 */
export function toImageSrc(
  value?: string | null,
  mimeType: string = "image/png",
  fallback: string = "/placeholder.svg",
): string {
  if (!value) return fallback;

  const trimmed = String(value).trim();
  if (!trimmed) return fallback;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/")) {
    // Local Vite public assets stay as-is; everything else resolves against backend.
    if (
      trimmed.startsWith("/placeholder") ||
      trimmed.startsWith("/lovable-uploads") ||
      trimmed.startsWith("/assets/")
    ) {
      return trimmed;
    }
    return `${API_ORIGIN}${trimmed}`;
  }

  // Relative backend media path (e.g. "images/products/foo.webp").
  if (IMAGE_PATH_RE.test(trimmed) || trimmed.startsWith("images/")) {
    return `${API_ORIGIN}/${trimmed}`;
  }

  const cleaned = cleanBase64(trimmed);
  if (!cleaned) return fallback;
  return `data:${mimeType};base64,${cleaned}`;
}

/**
 * Strips inline Base64 `data:image/...` URIs (and accidental large raw base64 blobs)
 * before persisting product records into `localStorage` so hydration/serialization
 * stay fast and never hit storage quota limits.
 */
export function stripBase64Image(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = String(value).trim();
  if (!trimmed) return undefined;
  if (/^data:image\//i.test(trimmed)) return undefined;
  if (
    trimmed.length > 512 &&
    !/^(https?:\/\/|\/|images\/|blob:)/i.test(trimmed) &&
    /^[A-Za-z0-9+/=\s]+$/.test(trimmed)
  ) {
    return undefined;
  }
  return trimmed;
}

/**
 * Produces a lean, Base64-free product snapshot safe for Zustand `localStorage`
 * persistence (`browsingHistoryStore`, `wishlistStore`).
 */
export function toPersistedProductSummary<
  T extends {
    id: number;
    name: string;
    price: number;
    image: string;
    thumbnailUrl?: string;
    additionalImages?: string[];
    contentBlocks?: unknown;
    attributeValues?: unknown;
    specifications?: Record<string, string>;
    attributes?: Record<string, string>;
    specs?: Record<string, string | number | boolean>;
    description?: string;
    features?: string[];
  },
>(product: T): T {
  const safeImage = stripBase64Image(product.image);
  const safeThumb = stripBase64Image(product.thumbnailUrl);
  const rest = { ...product };
  delete rest.additionalImages;
  delete rest.contentBlocks;
  delete rest.attributeValues;
  delete rest.specifications;
  delete rest.attributes;
  delete rest.specs;
  delete rest.features;
  if (typeof rest.description === "string" && rest.description.length > 180) {
    rest.description = rest.description.slice(0, 180);
  }
  return {
    ...rest,
    image: safeImage || safeThumb || "/placeholder.svg",
    thumbnailUrl: safeThumb,
  };
}

/**
 * Produces a lean, Base64-free basket item snapshot safe for `localStorage`.
 * Keeps all fields needed by CartDrawer, BasketPage, CheckoutPage, and promo logic.
 */
export function toPersistedBasketItem<
  T extends {
    id: number;
    name: string;
    price: number;
    image: string;
    thumbnailUrl?: string;
    quantity: number;
    additionalImages?: string[];
    contentBlocks?: unknown;
    attributeValues?: unknown;
    specifications?: Record<string, string>;
    attributes?: Record<string, string>;
    specs?: Record<string, string | number | boolean>;
    description?: string;
    features?: string[];
  },
>(item: T): T {
  const safeImage = stripBase64Image(item.image);
  const safeThumb = stripBase64Image(item.thumbnailUrl);
  const rest = { ...item };
  delete rest.additionalImages;
  delete rest.contentBlocks;
  delete rest.attributeValues;
  delete rest.specifications;
  delete rest.attributes;
  delete rest.specs;
  delete rest.description;
  delete rest.features;
  return {
    ...rest,
    image: safeImage || safeThumb || "/placeholder.svg",
    thumbnailUrl: safeThumb,
  };
}
