import type { GlobalSearchBanner, GlobalSearchCategory } from "@/lib/api";
import { toImageSrc } from "@/lib/base64";
import {
  type BannerDevice,
  safeBannerLink,
  selectHomeBanners,
} from "@/lib/home-banners";

export interface SearchBannerItem {
  id: string | number;
  title: string;
  link: string;
  imageUrl?: string;
}

export function resolveSearchCategoryHref(category: GlobalSearchCategory): string {
  const safeExplicitLink = safeBannerLink(category.link);
  if (safeExplicitLink && safeExplicitLink.startsWith("/")) {
    return safeExplicitLink;
  }
  const slug = category.slug?.trim();
  if (slug) {
    return `/category/${encodeURIComponent(slug.replace(/^\/+|\/+$/g, ""))}`;
  }
  return `/search?q=${encodeURIComponent(category.name.trim())}`;
}

function isBannerAllowedForDevice(
  banner: GlobalSearchBanner,
  device: BannerDevice,
): boolean {
  const tags = [banner.device, banner.deviceType, banner.tag, ...(banner.tags ?? [])]
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.toLowerCase());
  const deviceTags = tags.filter((tag) => tag === "desktop" || tag === "mobile");
  return deviceTags.length === 0 || deviceTags.includes(device);
}

/**
 * Normalizes banners returned by global search using shared device-aware rules
 * and safe links, falling back gracefully when search matches text-only campaigns.
 */
export function normalizeSearchBanners(
  banners: GlobalSearchBanner[] = [],
  device: BannerDevice,
): SearchBannerItem[] {
  const withArtwork = selectHomeBanners(banners, device);
  const byId = new Map<string, SearchBannerItem>();

  for (const item of withArtwork) {
    byId.set(String(item.id), item);
  }

  for (const banner of banners) {
    const key = String(banner.id);
    if (byId.has(key) || !isBannerAllowedForDevice(banner, device)) continue;

    const link = safeBannerLink(banner.link);
    if (!link) continue;

    const rawSource =
      device === "mobile"
        ? banner.mobileImage?.imageBase64 ||
          banner.mobileImage?.imageUrl ||
          banner.mobileImageBase64 ||
          banner.mobileImageUrl ||
          banner.imageBase64 ||
          banner.imageUrl
        : banner.desktopImage?.imageBase64 ||
          banner.desktopImage?.imageUrl ||
          banner.desktopImageBase64 ||
          banner.desktopImageUrl ||
          banner.imageBase64 ||
          banner.imageUrl;

    const imageUrl = rawSource
      ? toImageSrc(
          rawSource,
          (device === "mobile"
            ? banner.mobileImage?.mimeType || banner.mobileMimeType
            : banner.desktopImage?.mimeType || banner.desktopMimeType) ||
            banner.mimeType ||
            "image/jpeg",
          "",
        )
      : undefined;

    byId.set(key, {
      id: banner.id,
      title: banner.altText || banner.title || banner.name || "پیشنهاد ویژه",
      link,
      imageUrl: imageUrl || undefined,
    });
  }

  return Array.from(byId.values());
}
