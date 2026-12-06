import { defineTool } from "@lovable.dev/mcp-js";
import { fetchMcpJson, type McpCategorySummary } from "../api-client";

export default defineTool({
  name: "list_categories",
  title: "List categories",
  description:
    "List all live product categories currently available in the bazarAzad backend catalog.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async () => {
    const raw = await fetchMcpJson<McpCategorySummary[]>("/Category/categories");
    const categories = Array.isArray(raw) ? raw : [];
    return {
      content: [{ type: "text", text: JSON.stringify(categories, null, 2) }],
      structuredContent: { categories },
    };
  },
});
