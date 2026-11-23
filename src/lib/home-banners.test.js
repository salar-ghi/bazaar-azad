import { describe, expect, test } from 'bun:test';
import { safeBannerLink, selectHomeBanners } from './home-banners';

describe('device-specific home banners', () => {
  const paired = {
    id: 1,
    link: '/category/perfume',
    desktopImageUrl: 'https://example.com/desktop.webp',
    mobileImageUrl: 'https://example.com/mobile.webp',
  };
  test('desktop selects the desktop artwork and preserves the campaign link', () => {
    expect(selectHomeBanners([paired], 'desktop')).toEqual([
      { id: 1, title: 'بنر فروشگاه', imageUrl: paired.desktopImageUrl, link: '/category/perfume' },
    ]);
  });
  test('mobile selects mobile artwork, not desktop artwork', () => {
    expect(selectHomeBanners([paired], 'mobile')[0]?.imageUrl).toBe(paired.mobileImageUrl);
  });
  test('store-panel imageUrl is desktop artwork and mobileImageUrl is mobile artwork', () => {
    const record = {
      id: 42,
      name: 'عطر و ادکلن',
      imageUrl: 'data:image/png;base64,ZGVza3RvcA==',
      mobileImageUrl: 'data:image/webp;base64,bW9iaWxl',
      link: 'https://bazaar-azad.lovable.app/category/perfume',
      type: 1,
      size: 4,
    };
    expect(selectHomeBanners([record], 'desktop')).toEqual([
      { id: 42, title: record.name, imageUrl: record.imageUrl, link: record.link },
    ]);
    expect(selectHomeBanners([record], 'mobile')).toEqual([
      { id: 42, title: record.name, imageUrl: record.mobileImageUrl, link: record.link },
    ]);
  });
  test('separate device-tagged records never cross devices', () => {
    const records = [
      { id: 1, device: 'desktop', imageUrl: paired.desktopImageUrl, link: paired.link },
      { id: 2, tags: ['mobile'], imageUrl: paired.mobileImageUrl, link: paired.link },
    ];
    expect(selectHomeBanners(records, 'desktop').map((item) => item.id)).toEqual([1]);
    expect(selectHomeBanners(records, 'mobile').map((item) => item.id)).toEqual([2]);
  });
  test('nested mobile Base64 uses its own image MIME type', () => {
    const record = { ...paired, mobileImage: { imageBase64: 'YWJj', mimeType: 'image/webp' } };
    expect(selectHomeBanners([record], 'mobile')[0]?.imageUrl).toBe('data:image/webp;base64,YWJj');
  });
  test('legacy untagged images remain available on both devices', () => {
    const record = { id: 3, imageUrl: paired.desktopImageUrl, link: '/category/coffee' };
    expect(selectHomeBanners([record], 'mobile')[0]?.imageUrl).toBe(record.imageUrl);
    expect(selectHomeBanners([record], 'desktop')[0]?.imageUrl).toBe(record.imageUrl);
  });
  test('missing mobile artwork is not replaced by desktop-only artwork', () => {
    expect(selectHomeBanners([{ ...paired, mobileImageUrl: undefined }], 'mobile')).toEqual([]);
  });
  test('only banners with a usable image and destination are displayed', () => {
    expect(selectHomeBanners([{ id: 4, link: '/basket' }, { id: 5, imageUrl: paired.desktopImageUrl }], 'mobile')).toEqual([]);
  });
  test('external destinations work while executable links are rejected', () => {
    expect(safeBannerLink('https://example.com/sale')).toBe('https://example.com/sale');
    expect(safeBannerLink('javascript:alert(1)')).toBeUndefined();
    expect(safeBannerLink('//example.com')).toBeUndefined();
    expect(safeBannerLink('/\\example.com')).toBeUndefined();
  });
});