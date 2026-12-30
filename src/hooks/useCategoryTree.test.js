import { describe, expect, test } from "bun:test";
import { QueryClient } from "@tanstack/react-query";
import {
  buildCategoryTreeFromHomeCategories,
  getCategoryHref,
  seedCategoryTreeFromHome,
} from "./useCategoryTree";

describe("Home categoryTree seeding", () => {
  test("seeds full categoryTree when Home/Index includes categoryTree", () => {
    const queryClient = new QueryClient();
    const ok = seedCategoryTreeFromHome(queryClient, {
      heroBanners: [],
      categories: [{ id: 99, name: "Fallback", link: "/category/fallback" }],
      promoBanners: [],
      productCarousels: [],
      categoryTree: [
        {
          id: 1,
          name: "کالای دیجیتال",
          slug: "electronics",
          productCount: 0,
          children: [
            {
              id: 2,
              name: "موبایل",
              slug: "mobile",
              parentId: 1,
              productCount: 5,
            },
          ],
        },
      ],
    });

    expect(ok).toBe(true);
    const tree = queryClient.getQueryData(["category-tree"]);
    expect(tree).toHaveLength(1);
    expect(tree[0].name).toBe("کالای دیجیتال");
    expect(tree[0].totalProductCount).toBe(5);
    expect(queryClient.getQueryData(["category-tree-origin"])).toBe("full");
  });

  test("falls back to seeding categories when Home/Index omits categoryTree", () => {
    const queryClient = new QueryClient();
    const ok = seedCategoryTreeFromHome(queryClient, {
      heroBanners: [],
      categories: [
        { id: 10, name: "عطر و ادکلن", link: "/category/perfume" },
        { id: 11, name: "مراقبت پوست", link: "/category/beauty?sub=skincare" },
      ],
      promoBanners: [],
      productCarousels: [],
    });

    expect(ok).toBe(true);
    const tree = queryClient.getQueryData(["category-tree"]);
    expect(tree).toHaveLength(2);
    expect(tree[0].slug).toBe("perfume");
    expect(getCategoryHref(tree[1])).toBe("/category/beauty?sub=skincare");
    expect(queryClient.getQueryData(["category-tree-origin"])).toBe("home-categories");
  });

  test("buildCategoryTreeFromHomeCategories handles non-numeric IDs cleanly", () => {
    const nodes = buildCategoryTreeFromHomeCategories([
      { id: "abc", name: "قهوه", link: "/category/coffee" },
    ]);
    expect(nodes).toHaveLength(1);
    expect(nodes[0].slug).toBe("coffee");
    expect(nodes[0].totalProductCount).toBe(1);
  });
});
