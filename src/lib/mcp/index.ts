import { defineMcp } from "@lovable.dev/mcp-js";
import searchProductsTool from "./tools/search-products";
import getProductTool from "./tools/get-product";
import listCategoriesTool from "./tools/list-categories";

export default defineMcp({
  name: "shophub-mcp",
  title: "ShopHub MCP",
  version: "0.1.0",
  instructions:
    "Tools for the ShopHub e-commerce catalog. Use `list_categories` to see categories, `search_products` to find items by keyword/brand/category, and `get_product` for full details on one product.",
  tools: [searchProductsTool, getProductTool, listCategoriesTool],
});
