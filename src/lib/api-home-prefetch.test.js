import { afterEach, describe, expect, test } from "bun:test";
import { fetchHomeData } from "./api";

describe("fetchHomeData window.__HOME_PREFETCH__ consumption", () => {
  const prevWindow = globalThis.window;
  const prevFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.window = prevWindow;
    globalThis.fetch = prevFetch;
  });

  test("consumes and deletes matching window.__HOME_PREFETCH__, then falls back to apiFetch", async () => {
    let fetchCalls = 0;
    const prefetchedPayload = {
      heroBanners: [{ id: 1, title: "Mobile Hero", imageUrl: "/m.webp", link: "/offers" }],
      categories: [],
      promoBanners: [],
      productCarousels: [],
    };
    const networkPayload = {
      heroBanners: [{ id: 2, title: "Fresh Hero", imageUrl: "/f.webp", link: "/offers" }],
      categories: [],
      promoBanners: [],
      productCarousels: [],
    };

    const storage = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => storage.get(k) ?? null,
        setItem: (k, v) => storage.set(k, String(v)),
        removeItem: (k) => storage.delete(k),
      },
      __HOME_PREFETCH__: {
        device: "mobile",
        promise: Promise.resolve(prefetchedPayload),
      },
    };

    globalThis.fetch = async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify(networkPayload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    // 1. Consumes prefetch without calling fetch()
    const first = await fetchHomeData("mobile");
    expect(first).toEqual(prefetchedPayload);
    expect(fetchCalls).toBe(0);
    expect(globalThis.window.__HOME_PREFETCH__).toBeUndefined();

    // 2. Subsequent call falls back to network fetch()
    const second = await fetchHomeData("mobile");
    expect(second).toEqual(networkPayload);
    expect(fetchCalls).toBe(1);
  });

  test("ignores mismatched device prefetch and falls back on rejected prefetch", async () => {
    let fetchCalls = 0;
    const fallbackPayload = {
      heroBanners: [],
      categories: [],
      promoBanners: [],
      productCarousels: [],
    };

    globalThis.window = {
      localStorage: { getItem: () => null },
      __HOME_PREFETCH__: {
        device: "desktop",
        promise: Promise.resolve({ heroBanners: [{ id: 99 }], categories: [], promoBanners: [], productCarousels: [] }),
      },
    };

    globalThis.fetch = async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify(fallbackPayload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    // Mismatched device ('mobile' vs 'desktop') must not consume desktop prefetch
    const mobileRes = await fetchHomeData("mobile");
    expect(mobileRes).toEqual(fallbackPayload);
    expect(fetchCalls).toBe(1);
    expect(globalThis.window.__HOME_PREFETCH__).toBeDefined();

    // Rejected matching prefetch deletes handle and falls back cleanly
    globalThis.window.__HOME_PREFETCH__ = {
      device: "mobile",
      promise: Promise.reject(503),
    };
    const recovered = await fetchHomeData("mobile");
    expect(recovered).toEqual(fallbackPayload);
    expect(fetchCalls).toBe(2);
    expect(globalThis.window.__HOME_PREFETCH__).toBeUndefined();
  });
});
