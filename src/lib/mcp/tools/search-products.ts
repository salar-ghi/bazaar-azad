import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { featuredProducts } from "../../../data/mock-data";

export default defineTool({
  name: "search_products",
  title: "Search products",
  description:
    "Search the bazarAzad catalog by keyword, category, and/or brand. Returns matching products with price, rating, and category.",
  inputSchema: {
    query: z.string().optional().describe("Keyword to match in product name or brand"),
    category: z.string().optional().describe("Filter by category slug (e.g. electronics, coffee)"),
    brand: z.string().optional().describe("Filter by brand name"),
    limit: z.number().int().min(1).max(50).default(10),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query, category, brand, limit }) => {
    const q = query?.toLowerCase().trim();
    const results = featuredProducts
      .filter((p) => {
        if (category && p.category?.toLowerCase() !== category.toLowerCase()) return false;
        if (brand && (p.brand ?? "").toLowerCase() !== brand.toLowerCase()) return false;
        if (q) {
          const hay = `${p.name} ${p.brand ?? ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice(0, limit)
      .map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        price: p.price,
        discountPrice: p.discountPrice,
        rating: p.rating,
      }));

    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      structuredContent: { count: results.length, results },
    };
  },
});
