import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchMcpJson, type McpProductSummary } from "../api-client";

export default defineTool({
  name: "search_products",
  title: "Search products",
  description:
    "Search the live bazarAzad backend catalog by keyword, category, and/or brand.",
  inputSchema: {
    query: z.string().optional().describe("Keyword to match in product name or brand"),
    category: z.string().optional().describe("Filter by category slug (e.g. electronics, coffee)"),
    brand: z.string().optional().describe("Filter by brand name"),
    limit: z.number().int().min(1).max(50).default(10),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, category, brand, limit }) => {
    const raw = await fetchMcpJson<
      McpProductSummary[] | { items?: McpProductSummary[] }
    >("/Product/products");
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];

    const q = query?.toLowerCase().trim();
    const results = list
      .filter((p) => {
        const cat = String(p.category ?? p.categoryName ?? "");
        const br = String(p.brand ?? p.brandName ?? "");
        const name = String(p.name ?? p.productName ?? "");
        if (category && cat.toLowerCase() !== category.toLowerCase()) return false;
        if (brand && br.toLowerCase() !== brand.toLowerCase()) return false;
        if (q) {
          const hay = `${name} ${br}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice(0, limit)
      .map((p) => ({
        id: p.id,
        name: p.name ?? p.productName,
        brand: p.brand ?? p.brandName,
        category: p.category ?? p.categoryName,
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
