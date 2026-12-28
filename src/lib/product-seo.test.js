import { describe, expect, test } from "bun:test";
import { buildCanonicalUrl, resolveAbsoluteImageUrl } from "../components/seo/SEO";
import {
  buildBreadcrumbJsonLd,
  buildCategorySeo,
  buildItemListJsonLd,
  buildProductJsonLd,
  buildProductTitle,
} from "./product-seo";

describe("SEO URL helpers", () => {
  test("resolveAbsoluteImageUrl rejects empty/data URLs and resolves API and site static paths", () => {
    expect(resolveAbsoluteImageUrl(undefined)).toBeUndefined();
    expect(resolveAbsoluteImageUrl("")).toBeUndefined();
    expect(resolveAbsoluteImageUrl("   ")).toBeUndefined();
    expect(resolveAbsoluteImageUrl("data:image/png;base64,iVBORw0KGgo=")).toBeUndefined();
    expect(resolveAbsoluteImageUrl("blob:https://bazarazad.shop/123")).toBeUndefined();
    expect(resolveAbsoluteImageUrl("iVBORw0KGgoAAAANSUhEUgAAAAUA")).toBeUndefined();

    expect(resolveAbsoluteImageUrl("https://cdn.example.com/p.webp")).toBe(
      "https://cdn.example.com/p.webp",
    );
    expect(resolveAbsoluteImageUrl("http://cdn.example.com/p.jpg")).toBe(
      "http://cdn.example.com/p.jpg",
    );

    expect(resolveAbsoluteImageUrl("/images/products/1.webp")).toBe(
      "https://api.bazarazad.shop/images/products/1.webp",
    );
    expect(resolveAbsoluteImageUrl("images/products/1.webp")).toBe(
      "https://api.bazarazad.shop/images/products/1.webp",
    );
    expect(resolveAbsoluteImageUrl("/favicon.ico")).toBe(
      "https://bazarazad.shop/favicon.ico",
    );
    expect(resolveAbsoluteImageUrl("/placeholder.svg")).toBe(
      "https://bazarazad.shop/placeholder.svg",
    );
  });

  test("buildCanonicalUrl strips tracking params, fragments, and trailing slashes", () => {
    expect(buildCanonicalUrl("/")).toBe("https://bazarazad.shop/");
    expect(buildCanonicalUrl("/product/42/")).toBe("https://bazarazad.shop/product/42");
    expect(
      buildCanonicalUrl("/category/mobile/?utm_source=torob&utm_medium=cpc&fbclid=1&gclid=2"),
    ).toBe("https://bazarazad.shop/category/mobile");
    expect(
      buildCanonicalUrl("/category/beauty/?sub=skincare&utm_campaign=spring#top"),
    ).toBe("https://bazarazad.shop/category/beauty?sub=skincare");
  });
});

describe("Product & Category SEO helpers", () => {
  test("buildProductTitle includes خرید و قیمت and brand", () => {
    expect(buildProductTitle({ name: "گوشی S24", brand: "سامسونگ" })).toBe(
      "خرید و قیمت گوشی S24 سامسونگ",
    );
    expect(buildProductTitle({ name: "قهوه اسپرسو" })).toBe(
      "خرید و قیمت قهوه اسپرسو",
    );
  });

  test("buildProductJsonLd converts Toman to IRR, uses real stock, avoids fake reviewCount, and resolves images", () => {
    const product = {
      id: 101,
      name: "عطر ساواج",
      brand: "Dior",
      category: "perfume",
      price: 10_000_000,
      discountPrice: 8_500_000,
      rating: 4.7,
      reviewCount: 0,
      stockQuantity: 0,
      image: "images/products/sauvage.webp",
      additionalImages: [
        "data:image/png;base64,ZmFrZQ==",
        "/images/products/sauvage-2.webp",
        "images/products/sauvage.webp",
      ],
    };

    const ld = buildProductJsonLd(product);

    expect(ld.image).toEqual([
      "https://api.bazarazad.shop/images/products/sauvage.webp",
      "https://api.bazarazad.shop/images/products/sauvage-2.webp",
    ]);
    expect(ld.aggregateRating).toBeUndefined();
    expect(ld.offers.priceCurrency).toBe("IRR");
    expect(ld.offers.price).toBe(85_000_000);
    expect(ld.offers.availability).toBe("https://schema.org/OutOfStock");
    expect(ld.offers.url).toBe("https://bazarazad.shop/product/101");
    expect(ld.offers.priceValidUntil).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ld.offers.shippingDetails.shippingDestination.addressCountry).toBe("IR");
    expect(ld.offers.hasMerchantReturnPolicy.applicableCountry).toBe("IR");
    expect(ld.offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(7);

    const inStockReviewed = buildProductJsonLd({
      ...product,
      price: 20_000_000,
      discountPrice: undefined,
      stockQuantity: 5,
      reviewCount: 4,
    });
    expect(inStockReviewed.offers.availability).toBe("https://schema.org/InStock");
    expect(inStockReviewed.offers.shippingDetails.shippingRate.value).toBe(0);
    expect(inStockReviewed.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.7,
      reviewCount: 4,
      bestRating: 5,
      worstRating: 1,
    });
  });

  test("buildBreadcrumbJsonLd and buildItemListJsonLd use canonical public domain and absolute images", () => {
    const breadcrumb = buildBreadcrumbJsonLd({
      id: 5,
      name: "آیفون ۱۶",
      price: 50_000_000,
      rating: 5,
      category: "mobile",
      image: "/images/iphone.webp",
    });
    expect(breadcrumb.itemListElement).toHaveLength(3);
    expect(breadcrumb.itemListElement[1].item).toBe("https://bazarazad.shop/category/mobile");

    const list = buildItemListJsonLd("موبایل", [
      {
        id: 5,
        name: "آیفون ۱۶",
        image: "data:image/png;base64,abc",
        price: 50_000_000,
      },
      {
        id: 6,
        name: "گلکسی S25",
        image: "/images/s25.webp",
        price: 45_000_000,
      },
    ]);
    expect(list.itemListElement[0].image).toBeUndefined();
    expect(list.itemListElement[1].image).toBe(
      "https://api.bazarazad.shop/images/s25.webp",
    );
  });

  test("buildCategorySeo generates complete metadata & schemas for dynamic API categories", () => {
    const seo = buildCategorySeo({
      slug: "gaming-chair",
      categoryName: "صندلی گیمینگ",
      ancestors: [{ name: "کالای دیجیتال", path: "/category/electronics" }],
      products: [
        {
          id: 77,
          name: "صندلی گیمینگ DXRacer",
          brand: "DXRacer",
          price: 18_000_000,
          rating: 4.8,
          category: "gaming-chair",
          image: "/images/dx.webp",
        },
      ],
    });

    expect(seo.title).toBe("خرید و قیمت انواع صندلی گیمینگ");
    expect(seo.path).toBe("/category/gaming-chair");
    expect(seo.description).toContain("صندلی گیمینگ");
    expect(seo.description).toContain("DXRacer");
    expect(seo.keywords).toContain("صندلی گیمینگ");
    expect(seo.keywords).toContain("DXRacer");

    const types = seo.jsonLd.map((s) => s["@type"]);
    expect(types).toEqual(["BreadcrumbList", "CollectionPage", "ItemList"]);
    expect(seo.jsonLd[0].itemListElement).toHaveLength(3);
  });
});
