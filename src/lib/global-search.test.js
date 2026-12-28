import { afterEach, describe, expect, test } from 'bun:test';
import { fetchGlobalSearch } from './api';
import { normalizeSearchBanners, resolveSearchCategoryHref } from './global-search';

describe('global search API & helpers', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test('calls /Products/global-search with encoded query, limit, and forwards AbortSignal', async () => {
    let requestedUrl = '';
    let receivedSignal;

    globalThis.fetch = async (url, init) => {
      requestedUrl = String(url);
      receivedSignal = init?.signal;
      return new Response(
        JSON.stringify({
          data: {
            products: [{ id: 1, name: 'آیفون ۱۶', price: 70_000_000, category: 'mobile' }],
            categories: [{ id: 2, name: 'موبایل', slug: 'mobile', productCount: 12 }],
            banners: [
              {
                id: 'b1',
                name: 'جشنواره موبایل',
                imageUrl: '/images/mobile.jpg',
                mobileImageUrl: '/images/mobile-sm.jpg',
                link: '/category/mobile',
              },
            ],
            totalCount: 15,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    };

    const controller = new AbortController();
    const res = await fetchGlobalSearch('گوشی آیفون', 8, controller.signal);

    const parsed = new URL(requestedUrl);
    expect(parsed.pathname).toContain('/Products/global-search');
    expect(parsed.searchParams.get('q')).toBe('گوشی آیفون');
    expect(parsed.searchParams.get('limit')).toBe('8');
    expect(receivedSignal).toBe(controller.signal);
    expect(res.products).toHaveLength(1);
    expect(res.categories).toHaveLength(1);
    expect(res.banners).toHaveLength(1);
    expect(res.totalCount).toBe(15);
  });

  test('resolves category links safely and filters device-tagged search banners', () => {
    expect(
      resolveSearchCategoryHref({ id: 1, name: 'موبایل', slug: 'mobile' }),
    ).toBe('/category/mobile');
    expect(
      resolveSearchCategoryHref({ id: 2, name: 'ویژه', link: '//evil.com' }),
    ).toBe('/search?q=' + encodeURIComponent('ویژه'));

    const banners = normalizeSearchBanners(
      [
        {
          id: 'both',
          name: 'فروش ویژه',
          imageUrl: 'https://cdn.example.com/desk.jpg',
          mobileImageUrl: 'https://cdn.example.com/mob.jpg',
          link: '/offers',
        },
        {
          id: 'desk-only',
          title: 'دسکتاپ',
          device: 'desktop',
          imageUrl: 'https://cdn.example.com/d.jpg',
          link: '/category/laptop',
        },
        {
          id: 'bad-link',
          title: 'ناامن',
          link: 'javascript:alert(1)',
        },
      ],
      'mobile',
    );

    expect(banners).toHaveLength(1);
    expect(banners[0].title).toBe('فروش ویژه');
    expect(banners[0].imageUrl).toBe('https://cdn.example.com/mob.jpg');
  });
});
