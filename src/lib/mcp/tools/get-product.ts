import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchMcpJson, type McpProductSummary } from "../api-client";

export default defineTool({
  name: "get_product",
  title: "Get product details",
  description:
    "Fetch full details for one bazarAzad product by its numeric id, including price, brand, category, rating, and specifications.",
  inputSchema: {
    id: z.number().int().describe("Product id"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ id }) => {
    const product = await fetchMcpJson<McpProductSummary>(`/Product/products/${id}`);
    if (!product) {
      return {
        content: [
          {
            type: "text",
            text: `No live product found with id ${id} (server offline or product does not exist).`,
          },
        ],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
      structuredContent: { product },
    };
  },
});
