import { describe, expect, test } from "bun:test";
import { formatWarrantyLabel, mapApiProduct, normalizeContentBlocks } from "./category-mappers";
import { mapApiBasketItem } from "./services/basketService";
import { buildProductDescription } from "./product-seo";
import { API_ORIGIN } from "./base64";

describe("normalizeContentBlocks & strategy-aware pricing", () => {
  test("sorts content blocks by sortOrder, resolves relative WebP images, keeps dividers, drops empty blocks", () => {
    const blocks = normalizeContentBlocks([
      {
        id: "b2",
        type: "IMAGE",
        imageUrl: "images/products/introduction/hero.webp",
        caption: "  نمای نزدیک  ",
        sortOrder: 2,
      },
      { type: "paragraph", text: "   ", sortOrder: 1 },
      { type: "divider", sortOrder: 3 },
      {
        id: "b1",
        type: "heading",
        text: "  طراحی تیتانیومی  ",
        sortOrder: 0,
      },
    ]);

    expect(blocks).toEqual([
      {
        id: "b1",
        type: "heading",
        text: "طراحی تیتانیومی",
        image: undefined,
        caption: undefined,
        sortOrder: 0,
      },
      {
        id: "b2",
        type: "image",
        text: undefined,
        image: `${API_ORIGIN}/images/products/introduction/hero.webp`,
        caption: "نمای نزدیک",
        sortOrder: 2,
      },
      {
        id: "block-2",
        type: "divider",
        text: undefined,
        image: undefined,
        caption: undefined,
        sortOrder: 3,
      },
    ]);
  });

  test("resolves fallback prices according to pricingStrategy using available stock batches", () => {
    const prices = [
      { amount: 1000, quantity: 5, soldQuantity: 5, effectiveDate: "2026-01-01" }, // sold out
      { amount: 2000, quantity: 4, soldQuantity: 1, effectiveDate: "2026-02-01" }, // 3 remaining
      { amount: 5000, quantity: 2, soldQuantity: 1, effectiveDate: "2026-03-01" }, // 1 remaining
    ];

    const base = { id: 1, name: "Test", price: 0, rating: 4.5, category: "mobile", prices };

    expect(mapApiProduct({ ...base, pricingStrategy: "fifo" }).price).toBe(2000);
    expect(mapApiProduct({ ...base, pricingStrategy: "latest" }).price).toBe(5000);
    expect(mapApiProduct({ ...base, pricingStrategy: "lifo" }).price).toBe(5000);
    expect(mapApiProduct({ ...base, pricingStrategy: "highest" }).price).toBe(5000);
    expect(mapApiProduct({ ...base, pricingStrategy: "lowest" }).price).toBe(2000);
    // Weighted average: (2000*3 + 5000*1) / (3 + 1) = 11000 / 4 = 2750
    expect(mapApiProduct({ ...base, pricingStrategy: "average" }).price).toBe(2750);
    // Explicit p.price always wins over prices[]
    expect(mapApiProduct({ ...base, price: 3333, pricingStrategy: "highest" }).price).toBe(3333);
  });

  test("populates hasIntroduction, introSummary, pricingStrategy, and contentBlocks in mapApiProduct", () => {
    const product = mapApiProduct({
      id: 7,
      name: "محصول نمونه",
      price: 120000,
      rating: 4.8,
      category: "perfume",
      pricingStrategy: "latest",
      contentBlocks: [
        { type: "heading", text: "معرفی تخصصی رایحه", sortOrder: 1 },
        { type: "paragraph", text: "متن توضیحی", sortOrder: 2 },
      ],
    });

    expect(product.pricingStrategy).toBe("latest");
    expect(product.hasIntroduction).toBe(true);
    expect(product.introSummary).toBe("معرفی تخصصی رایحه");
    expect(product.contentBlocks).toHaveLength(2);
    expect(buildProductDescription(product)).toContain("معرفی تخصصی رایحه");
  });

  test("trusts backend strategy-resolved unitPrice in mapApiBasketItem when item.product is absent or stale", () => {
    // RetailEcommerce BasketService payload without embedded item.product
    const flatItem = mapApiBasketItem({
      id: 11,
      productId: 42,
      productName: "کالای نمونه",
      quantity: 2,
      unitPrice: 140000,
    });
    expect(flatItem.price).toBe(140000);
    expect(flatItem.unitPrice).toBe(140000);
    expect(flatItem.discountPrice).toBeUndefined();

    // Strategy raised live unitPrice above legacy embedded product.price
    const raisedItem = mapApiBasketItem({
      productId: 43,
      productName: "کالای جدید",
      quantity: 1,
      unitPrice: 180000,
      product: { id: 43, name: "کالای جدید", price: 150000, rating: 4.5, category: "mobile" },
    });
    expect(raisedItem.price).toBe(180000);
    expect(raisedItem.discountPrice).toBeUndefined();

    // Real discount where unitPrice < product.price
    const discountedItem = mapApiBasketItem({
      productId: 44,
      productName: "کالای تخفیف‌دار",
      quantity: 1,
      unitPrice: 120000,
      product: { id: 44, name: "کالای تخفیف‌دار", price: 150000, rating: 4.5, category: "mobile" },
    });
    expect(discountedItem.price).toBe(150000);
    expect(discountedItem.discountPrice).toBe(120000);
  });

  test("maps warranty fields cleanly and formats human-readable گارانتی labels", () => {
    const withStructuredWarranty = mapApiProduct({
      id: 91,
      name: "گوشی موبایل",
      price: 35_000_000,
      rating: 4.9,
      category: "mobile",
      warrantyName: "داریا همراه",
      warrantyDurationMonths: 18,
    });
    expect(withStructuredWarranty.warrantyName).toBe("داریا همراه");
    expect(withStructuredWarranty.warrantyDurationMonths).toBe(18);
    expect(withStructuredWarranty.warrantyLabel).toBe("گارانتی ۱۸ ماهه داریا همراه");

    const withExplicitLabel = mapApiProduct({
      id: 92,
      name: "لپ‌تاپ",
      price: 75_000_000,
      rating: 4.7,
      category: "laptop",
      warrantyLabel: "گارانتی ۲۴ ماهه سازگار",
    });
    expect(withExplicitLabel.warrantyLabel).toBe("گارانتی ۲۴ ماهه سازگار");

    const fromAttr = mapApiProduct({
      id: 93,
      name: "هدفون",
      price: 5_000_000,
      rating: 4.5,
      category: "electronics",
      specifications: { "گارانتی": "۱۸ ماهه شرکتی" },
    });
    expect(fromAttr.warrantyLabel).toBe("گارانتی ۱۸ ماهه شرکتی");
    expect(formatWarrantyLabel({ warrantyName: "معتبر", warrantyDurationMonths: 12 })).toBe(
      "گارانتی ۱۲ ماهه معتبر",
    );
  });
});
