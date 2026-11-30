/**
 * Metadata-driven faceted filtering (attributes + variants).
 *
 * Layer 1 — Global facets (brand, price, in-stock, express, discounted, seller rating):
 *   Apply across every category in the storefront.
 * Layer 2 — Category-specific dynamic EAV attributes:
 *   Defined per category (with parent inheritance) in store-panel via
 *   `GET /api/Category/categories/{categoryId}/attributes` (or legacy `/api/Category/{slug}/attributes`).
 * Layer 3 — Product variants (color, size, capacity, material, style, custom):
 *   Defined per product in store-panel (`product.variants[]`) and surfaced
 *   automatically as interactive swatch / chip filters & card previews.
 */
import type { AttributeDataType, ProductVariantType } from "@/types/product";

export type AttributeInputType = "select" | "multiselect" | "boolean" | "range";

export type FacetSource = "category-attribute" | "variant" | "inferred";

export interface AttributeOption {
  id?: number;
  value: string;
  label?: string;
  displayOrder?: number;
  colorHex?: string;
}

/** Normalized category attribute or variant facet definition. */
export interface CategoryAttributeDefinition {
  id?: number | string;
  /** Numeric AttributeDefinition id from store-panel (for matching ProductAttributeValue) */
  attributeDefinitionId?: number;
  /** Stable machine key, also used as the URL query param (e.g. `ram`, `v_color`). */
  key: string;
  /** Human readable (Persian) label, also matches spec labels on products. */
  name: string;
  type: AttributeInputType;
  /** Raw store-panel EAV dataType when coming from backend */
  dataType?: AttributeDataType;
  isFilterable: boolean;
  isSearchable?: boolean;
  /** True for variant facets (color, size, capacity…) or variant-flagged attributes */
  isVariant?: boolean;
  /** Visual hint when sourced from product variants */
  variantType?: ProductVariantType;
  /** Origin of this facet definition */
  source?: FacetSource;
  /** Populated when inherited from an ancestor category */
  inheritedFrom?: { id: number; name: string };
  isRequired?: boolean;
  displayOrder: number;
  unit?: string;
  /** Pre-defined options; when omitted they are derived from products. */
  options?: AttributeOption[];
  /** Start collapsed in the sidebar. */
  collapsed?: boolean;
  min?: number;
  max?: number;
}

export interface GlobalFilterState {
  brands: string[];
  priceMin?: number;
  priceMax?: number;
  inStock: boolean;
  express: boolean;
  discounted: boolean;
  sellerRating?: number;
}

export interface FilterState extends GlobalFilterState {
  /** attribute/variant key -> selected values (range: ["min-max"]) */
  attrs: Record<string, string[]>;
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
  selected: boolean;
  /** Populated for color variant swatches */
  colorHex?: string;
}

export interface ActiveFilterChip {
  id: string;
  group: string;
  label: string;
  colorHex?: string;
  onRemove: () => void;
}
