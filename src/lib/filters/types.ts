/**
 * Metadata-driven faceted filtering.
 *
 * Global facets (brand, price, in-stock, express, seller rating) are
 * hardcoded and apply to every product in the catalog. Category facets are
 * defined per category on the backend (`CategoryAttributeDefinition`) and
 * rendered dynamically based on `isFilterable` + `displayOrder`.
 */

export type AttributeInputType = "select" | "multiselect" | "boolean" | "range";

export interface AttributeOption {
  value: string;
  label?: string;
  displayOrder?: number;
}

/** Shape returned by `GET /api/Category/{slug}/attributes`. */
export interface CategoryAttributeDefinition {
  id?: number | string;
  /** Stable machine key, also used as the URL query param (e.g. `ram`). */
  key: string;
  /** Human readable (Persian) label, also matches spec labels on products. */
  name: string;
  type: AttributeInputType;
  isFilterable: boolean;
  isSearchable?: boolean;
  /** Variant attributes (color, size…) differ per SKU of the same product. */
  isVariant?: boolean;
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
  sellerRating?: number;
}

export interface FilterState extends GlobalFilterState {
  /** attribute key -> selected values (range: ["min-max"]) */
  attrs: Record<string, string[]>;
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
  selected: boolean;
}
