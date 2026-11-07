import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { featuredProducts } from "../../../data/mock-data";

export default defineTool({
  name: "get_product",
  title: "Get product details",
  description:
    "Fetch full details for one bazarAzad product by its numeric id, including price, brand, category, rating, and specifications.",
  inputSchema: {
    id: z.number().int().describe("Product id"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ id }) => {
    const product = featuredProducts.find((p) => p.id === id);
    if (!product) {
      return {
        content: [{ type: "text", text: `No product found with id ${id}` }],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
      structuredContent: { product },
    };
  },
});
