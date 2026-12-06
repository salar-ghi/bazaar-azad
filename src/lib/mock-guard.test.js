import { describe, expect, test } from "bun:test";
import {
  assertNotMockProduct,
  filterOutMockProducts,
  isMockProduct,
} from "./mock-guard";
import { mapApiProduct } from "./category-mappers";
import { mapApiBasketItem, addItemToBasket } from "./services/basketService";
import { submitOrder } from "./services/orderService";
import { filterProductsBySlug } from "./services/categoryService";
import { beautyCatalog } from "../data/beauty-data";
import { coffeeProducts } from "../data/coffee-data";
import { perfumeProducts } from "../data/perfume-data";
import { sportsProducts } from "../data/sports-data";
import { electronicsProducts } from "../data/electronics-data";
import { booksProducts } from "../data/books-data";
import { toysProducts } from "../data/toys-data";
import { groceryProducts } from "../data/supermarket-data";
import { allProducts, featuredProducts } from "../data/mock-data";

describe("mock-guard & no-mock guarantees", () => {
  test("blocks legacy mock product ID 910 and invalid/tagged mocks while allowing real API ID 910", () => {
    const legacyBeauty910 = {
      id: 910,
      name: "کرم ضد آفتاب SPF 50 Bioderma Photoderm",
      price: 680000,
      rating: 4.9,
      image: "/placeholder.svg",
      category: "beauty",
    };

    expect(isMockProduct(legacyBeauty910)).toBe(true);
    expect(() => assertNotMockProduct(legacyBeauty910)).toThrow();

    expect(isMockProduct({ id: 0, name: "Invalid" })).toBe(true);
    expect(isMockProduct({ id: -5, name: "Negative" })).toBe(true);
    expect(isMockProduct({ id: 500, name: "Marked", isMock: true })).toBe(true);
    expect(isMockProduct({ id: 500, name: "Marked", source: "mock" })).toBe(true);

    // Real backend product mapped through mapApiProduct — even if DB assigns ID 910
    const apiProduct = mapApiProduct({
      id: 910,
      name: "کرم ضد آفتاب SPF 50 Bioderma Photoderm",
      price: 680000,
      categoryName: "beauty",
    });
    expect(apiProduct.source).toBe("api");
    expect(apiProduct.isMock).toBe(false);
    expect(isMockProduct(apiProduct)).toBe(false);
    expect(() => assertNotMockProduct(apiProduct)).not.toThrow();

    const apiBasketItem = mapApiBasketItem({
      id: 12,
      productId: 910,
      productName: "کرم ضد آفتاب SPF 50 Bioderma Photoderm",
      quantity: 1,
      unitPrice: 680000,
    });
    expect(apiBasketItem.source).toBe("api");
    expect(isMockProduct(apiBasketItem)).toBe(false);

    const cleaned = filterOutMockProducts([legacyBeauty910, apiProduct]);
    expect(cleaned).toHaveLength(1);
    expect(cleaned[0].source).toBe("api");
  });

  test("rejects mock items in basket and order service calls before hitting backend", async () => {
    const legacyMock = {
      id: 910,
      name: "کرم ضد آفتاب SPF 50 Bioderma Photoderm",
      price: 680000,
      rating: 4.9,
      image: "/placeholder.svg",
      category: "beauty",
    };

    await expect(addItemToBasket("guest-1", legacyMock, 1)).rejects.toThrow();
    await expect(
      submitOrder({
        userId: 1,
        items: [{ ...legacyMock, quantity: 1 }],
      }),
    ).rejects.toThrow();
  });

  test("all local product catalog arrays are empty and category filter never returns unrelated items", () => {
    expect(beautyCatalog).toEqual([]);
    expect(coffeeProducts).toEqual([]);
    expect(perfumeProducts).toEqual([]);
    expect(sportsProducts).toEqual([]);
    expect(electronicsProducts).toEqual([]);
    expect(booksProducts).toEqual([]);
    expect(toysProducts).toEqual([]);
    expect(groceryProducts).toEqual([]);
    expect(featuredProducts).toEqual([]);
    expect(allProducts).toEqual([]);

    const realLaptop = mapApiProduct({
      id: 42,
      name: "لپ‌تاپ ایسوس ROG",
      price: 50000000,
      categoryName: "laptop",
    });
    expect(filterProductsBySlug([realLaptop], "beauty")).toEqual([]);
    expect(filterProductsBySlug([realLaptop], "coffee")).toEqual([]);
    expect(filterProductsBySlug([realLaptop], "laptop")).toEqual([realLaptop]);
  });
});
