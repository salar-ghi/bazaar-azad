import { describe, expect, test } from "bun:test";
import { mapApiProduct, normalizeProductVariants } from "../category-mappers";
import { findCategoryBySlug, normalizeCategoryAttributeRecord } from "../api";
import {
  applyFilters,
  attributeFacet,
  extractProductCardHighlights,
  mergeCategoryAndVariantDefinitions,
  resolveAttributeValuesToSpecs,
  toggleCount,
} from "./engine";
import { countActive, parseFilterState, serializeFilterState } from "./url";

const EMPTY_STATE = {
  brands: [],
  inStock: false,
  express: false,
  discounted: false,
  attrs: {},
};

describe("store-panel EAV attributes & product variants integration", () => {
  const backendAssignments = [
    {
      id: 1,
      categoryId: 10,
      attributeDefinitionId: 101,
      isFilterable: true,
      sortOrder: 1,
      attributeDefinition: {
        id: 101,
        code: "screen_type",
        name: "نوع نمایشگر",
        dataType: "Select",
        isFilterable: true,
        isSearchable: true,
        sortOrder: 1,
        options: [
          { id: 1, value: "oled", label: "OLED", sortOrder: 1, isActive: true },
          { id: 2, value: "amoled", label: "AMOLED", sortOrder: 2, isActive: true },
        ],
      },
    },
    {
      id: 2,
      categoryId: 10,
      attributeDefinitionId: 102,
      isFilterable: true,
      sortOrder: 2,
      attributeDefinition: {
        id: 102,
        code: "features",
        name: "امکانات",
        dataType: "MultiSelect",
        isFilterable: true,
        sortOrder: 2,
        options: [
          { id: 11, value: "5g", label: "پشتیبانی 5G", sortOrder: 1, isActive: true },
          { id: 12, value: "nfc", label: "NFC", sortOrder: 2, isActive: true },
          { id: 13, value: "ip68", label: "ضد آب IP68", sortOrder: 3, isActive: true },
        ],
      },
    },
    {
      id: 3,
      categoryId: 10,
      attributeDefinitionId: 103,
      isFilterable: true,
      sortOrder: 3,
      attributeDefinition: {
        id: 103,
        code: "ram_gb",
        name: "حافظه رم",
        dataType: "Integer",
        unit: "گیگابایت",
        isFilterable: true,
        sortOrder: 3,
      },
    },
    {
      id: 4,
      categoryId: 10,
      attributeDefinitionId: 104,
      isFilterable: true,
      sortOrder: 4,
      attributeDefinition: {
        id: 104,
        code: "wireless_charge",
        name: "شارژ بی‌سیم",
        dataType: "Boolean",
        isFilterable: true,
        sortOrder: 4,
      },
    },
  ];

  const remoteDefs = backendAssignments
    .map((a) => normalizeCategoryAttributeRecord(a))
    .filter(Boolean);

  const products = [
    mapApiProduct({
      id: 1,
      name: "آیفون ۱۵ پرو",
      price: 90000000,
      discountPrice: 85000000,
      rating: 4.9,
      category: "mobile",
      categoryId: 10,
      brandName: "Apple",
      isExpressDelivery: true,
      stockQuantity: 4,
      attributeValues: [
        { attributeDefinitionId: 101, attributeCode: "screen_type", attributeOptionId: 1 },
        { attributeDefinitionId: 102, attributeCode: "features", attributeOptionIds: [11, 12, 13] },
        { attributeDefinitionId: 103, attributeCode: "ram_gb", intValue: 8 },
        { attributeDefinitionId: 104, attributeCode: "wireless_charge", boolValue: true },
      ],
      variants: [
        {
          name: "رنگ",
          type: "color",
          options: [
            { name: "مشکی تیتانیوم", value: "#262626", isAvailable: true },
            { name: "آبی تیره", value: "#1e3a8a", isAvailable: true },
          ],
        },
        {
          name: "ظرفیت",
          type: "capacity",
          options: [
            { name: "256GB", value: "256GB", priceAdjustment: 0, isAvailable: true },
            { name: "512GB", value: "512GB", priceAdjustment: 8000000, isAvailable: true },
          ],
        },
      ],
    }),
    mapApiProduct({
      id: 2,
      name: "گلکسی S24 اولترا",
      price: 78000000,
      rating: 4.8,
      category: "mobile",
      categoryId: 10,
      brandName: "Samsung",
      stockQuantity: 10,
      attributeValues: [
        { attributeDefinitionId: 101, attributeCode: "screen_type", attributeOptionId: 2 },
        { attributeDefinitionId: 102, attributeCode: "features", attributeOptionIds: [11, 13] },
        { attributeDefinitionId: 103, attributeCode: "ram_gb", intValue: 12 },
        { attributeDefinitionId: 104, attributeCode: "wireless_charge", boolValue: false },
      ],
      variants: [
        {
          name: "رنگ",
          type: "color",
          options: [
            { name: "مشکی تیتانیوم", value: "#262626", isAvailable: true },
            { name: "سفید", value: "#f8fafc", isAvailable: true },
          ],
        },
        {
          name: "ظرفیت",
          type: "capacity",
          options: [
            { name: "512GB", value: "512GB", priceAdjustment: 0, isAvailable: true },
            { name: "1TB", value: "1TB", priceAdjustment: 10000000, isAvailable: true },
          ],
        },
      ],
    }),
  ];

  test("maps store-panel category attributes and merges product variant facets", () => {
    const merged = mergeCategoryAndVariantDefinitions(remoteDefs, products);
    const keys = merged.map((d) => d.key);
    expect(keys).toContain("v_color");
    expect(keys).toContain("v_capacity");
    expect(keys).toContain("screen_type");
    expect(keys).toContain("features");
    expect(keys).toContain("ram_gb");
    expect(keys).toContain("wireless_charge");

    const colorDef = merged.find((d) => d.key === "v_color");
    expect(colorDef?.variantType).toBe("color");
    expect(colorDef?.options?.find((o) => o.label === "آبی تیره")?.colorHex).toBe("#1e3a8a");
  });

  test("filters products by EAV Select, MultiSelect, Integer range, Boolean, and Variant facets", () => {
    const defs = mergeCategoryAndVariantDefinitions(remoteDefs, products);

    // Select EAV attribute (option id 2 = AMOLED)
    const amoled = applyFilters(
      products,
      { ...EMPTY_STATE, attrs: { screen_type: ["2"] } },
      defs,
    );
    expect(amoled.map((p) => p.id)).toEqual([2]);

    // MultiSelect EAV attribute (option id 12 = NFC -> only product 1)
    const nfc = applyFilters(
      products,
      { ...EMPTY_STATE, attrs: { features: ["12"] } },
      defs,
    );
    expect(nfc.map((p) => p.id)).toEqual([1]);

    // Integer range EAV attribute (10..16 GB RAM -> only product 2)
    const highRam = applyFilters(
      products,
      { ...EMPTY_STATE, attrs: { ram_gb: ["10-16"] } },
      defs,
    );
    expect(highRam.map((p) => p.id)).toEqual([2]);

    // Boolean EAV attribute (wireless_charge = true -> only product 1)
    const wireless = applyFilters(
      products,
      { ...EMPTY_STATE, attrs: { wireless_charge: ["1"] } },
      defs,
    );
    expect(wireless.map((p) => p.id)).toEqual([1]);

    // Variant color filter ("سفید" -> only product 2)
    const white = applyFilters(
      products,
      { ...EMPTY_STATE, attrs: { v_color: ["سفید"] } },
      defs,
    );
    expect(white.map((p) => p.id)).toEqual([2]);

    // Variant capacity filter ("512GB" -> both products)
    const cap512 = applyFilters(
      products,
      { ...EMPTY_STATE, attrs: { v_capacity: ["512GB"] } },
      defs,
    );
    expect(cap512.map((p) => p.id)).toEqual([1, 2]);

    // Global discounted filter
    const discounted = applyFilters(
      products,
      { ...EMPTY_STATE, discounted: true },
      defs,
    );
    expect(discounted.map((p) => p.id)).toEqual([1]);
    expect(toggleCount(products, EMPTY_STATE, defs, "discounted")).toBe(1);
  });

  test("computes disjunctive facet counts and resolves human-readable card attribute labels", () => {
    const defs = mergeCategoryAndVariantDefinitions(remoteDefs, products);
    const screenDef = defs.find((d) => d.key === "screen_type");
    const facet = attributeFacet(
      products,
      { ...EMPTY_STATE, attrs: { screen_type: ["1"] } },
      defs,
      screenDef,
    );
    expect(facet.options).toEqual([
      { value: "1", label: "OLED", count: 1, selected: true, colorHex: undefined },
      { value: "2", label: "AMOLED", count: 1, selected: false, colorHex: undefined },
    ]);

    const highlights = extractProductCardHighlights(products[0], defs, 3);
    expect(highlights[0]).toEqual({ label: "نوع نمایشگر", value: "OLED" });
    expect(highlights.some((h) => h.label === "حافظه رم" && h.value === "8 گیگابایت")).toBe(true);
  });

  test("normalizes legacy flat API variants into structured variant groups", () => {
    const normalized = normalizeProductVariants([
      { id: 1, productId: 9, variantName: "A", attributes: { رنگ: "قرمز", سایز: "L" } },
      { id: 2, productId: 9, variantName: "B", attributes: { رنگ: "آبی", سایز: "XL" } },
    ]);
    expect(normalized).toHaveLength(2);
    expect(normalized.find((v) => v.type === "color")?.options.map((o) => o.name)).toEqual([
      "قرمز",
      "آبی",
    ]);
    expect(normalized.find((v) => v.type === "size")?.options.map((o) => o.name)).toEqual([
      "L",
      "XL",
    ]);
  });

  test("matches backend Persian categories by storefront slug and round-trips filter URL params", () => {
    const categories = [
      { id: 1, name: "کالای دیجیتال", parentId: null },
      { id: 10, name: "گوشی موبایل", parentId: 1 },
      { id: 20, name: "عطر و ادکلن", parentId: null },
    ];
    expect(findCategoryBySlug("mobile", categories)?.id).toBe(10);
    expect(findCategoryBySlug("perfume", categories)?.id).toBe(20);
    expect(findCategoryBySlug("electronics", categories)?.id).toBe(1);

    const defs = mergeCategoryAndVariantDefinitions(remoteDefs, products);
    const state = {
      brands: ["Apple"],
      priceMin: 10000000,
      priceMax: 95000000,
      inStock: true,
      express: true,
      discounted: true,
      sellerRating: 4,
      attrs: { v_color: ["آبی تیره"], screen_type: ["1"] },
    };
    const serialized = serializeFilterState(state, defs, new URLSearchParams("sub=flagship"));
    expect(serialized.get("sub")).toBe("flagship");
    expect(serialized.get("discounted")).toBe("1");
    const parsed = parseFilterState(serialized, defs);
    expect(parsed).toEqual(state);
    expect(countActive(parsed)).toBe(8);
  });

  test("resolves typed EAV option IDs, multi-select options, booleans, and units for product specifications", () => {
    const specs = resolveAttributeValuesToSpecs(products[0].attributeValues, remoteDefs);
    expect(specs["نوع نمایشگر"]).toBe("OLED");
    expect(specs["امکانات"]).toBe("پشتیبانی 5G، NFC، ضد آب IP68");
    expect(specs["حافظه رم"]).toBe("۸ گیگابایت");
    expect(specs["شارژ بی‌سیم"]).toBe("بله");
  });
});
