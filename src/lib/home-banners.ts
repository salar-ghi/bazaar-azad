import { toImageSrc } from './base64';

export type BannerDevice = 'desktop' | 'mobile';

export interface BannerImage {
  imageUrl?: string;
  imageBase64?: string;
  mimeType?: string;
}

/** One campaign with two artworks, or a legacy/device-tagged artwork. */
export interface ResponsiveBanner extends BannerImage {
  id: string | number;
  title?: string;
  /** store-panel uses name for the campaign title and imageUrl for desktop artwork. */
  name?: string;
  altText?: string;
  link?: string;
  desktopImage?: BannerImage;
  mobileImage?: BannerImage;
  desktopImageUrl?: string;
  desktopImageBase64?: string;
  desktopMimeType?: string;
  mobileImageUrl?: string;
  mobileImageBase64?: string;
  mobileMimeType?: string;
  device?: BannerDevice | 'all';
  deviceType?: BannerDevice | 'all';
  tag?: string;
  tags?: string[];
}

export interface DisplayBanner {
  id: string | number;
  title: string;
  imageUrl: string;
  link: string;
}

export function safeBannerLink(value?: string): string | undefined {
  const link = value?.trim();
  if (!link || link.startsWith('//') || /[\\\u0000-\u001f]/.test(link)) return undefined;
  if (link.startsWith('/')) return link;
  try {
    const url = new URL(link);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function selectHomeBanners(banners: ResponsiveBanner[] = [], device: BannerDevice): DisplayBanner[] {
  return banners.flatMap((banner) => {
    const tags = [banner.device, banner.deviceType, banner.tag, ...(banner.tags ?? [])]
      .filter((tag): tag is string => typeof tag === 'string')
      .map((tag) => tag.toLowerCase());
    const deviceTags = tags.filter((tag) => tag === 'desktop' || tag === 'mobile');
    if (deviceTags.length && !deviceTags.includes(device)) return [];

    const image = device === 'mobile' ? banner.mobileImage : banner.desktopImage;
    const encoded = device === 'mobile' ? banner.mobileImageBase64 : banner.desktopImageBase64;
    const url = device === 'mobile' ? banner.mobileImageUrl : banner.desktopImageUrl;
    const mime = device === 'mobile' ? banner.mobileMimeType : banner.desktopMimeType;
    const source = image?.imageBase64 || image?.imageUrl || encoded || url || banner.imageBase64 || banner.imageUrl;
    const link = safeBannerLink(banner.link);
    if (!source || !link) return [];
    return [{
      id: banner.id,
      title: banner.altText || banner.title || banner.name || 'بنر فروشگاه',
      imageUrl: toImageSrc(source, image?.mimeType || mime || banner.mimeType || 'image/jpeg', ''),
      link,
    }].filter((item) => item.imageUrl);
  });
}