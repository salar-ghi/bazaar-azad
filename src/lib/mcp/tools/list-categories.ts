import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { featuredProducts } from "../../../data/mock-data";

export default defineTool({
  name: "list_categories",
  title: "List categories",
  description:
    "List all product categories currently available in the bazarAzad catalog, with product counts.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const counts = new Map<string, number>();
    for (const p of featuredProducts) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    const categories = Array.from(counts.entries()).map(([slug, count]) => ({ slug, count }));
    return {
      content: [{ type: "text", text: JSON.stringify(categories, null, 2) }],
      structuredContent: { categories },
    };
  },
});
