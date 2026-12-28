// EAV Attribute & Variant models — aligned 1:1 with store-panel backend DTOs.

export type AttributeDataType =
  | "String"
  | "Integer"
  | "Decimal"
  | "Boolean"
  | "Date"
  | "Select"
  | "MultiSelect";

export interface ProductAttributeValue {
  id?: number;
  productId?: number;
  attributeDefinitionId: number;
  attributeCode?: string;
  attributeName?: string;
  stringValue?: string | null;
  intValue?: number | null;
  decimalValue?: number | null;
  boolValue?: boolean | null;
  dateValue?: string | null;
  attributeOptionId?: number | null;
  /** For MultiSelect — list of option ids. */
  attributeOptionIds?: number[] | null;
  /** Optional resolved display label from backend or attribute definition lookup */
  optionLabel?: string | null;
  optionLabels?: string[] | null;
  /** Legacy fallback field */
  value?: string | number | boolean | null;
}

export type ProductVariantType =
  | "color"
  | "size"
  | "material"
  | "style"
  | "capacity"
  | "custom";

export interface ProductVariantOption {
  id?: number;
  name: string;
  /** Color hex (e.g. "#171717") for color variants, or canonical option value */
  value: string;
  priceAdjustment?: number;
  stockQuantity?: number;
  sku?: string;
  isAvailable?: boolean;
}

export interface ProductVariant {
  id?: number;
  name: string;
  type: ProductVariantType;
  options: ProductVariantOption[];
  required?: boolean;
  displayOrder?: number;
}

export type ProductContentBlockType =
  | "heading"
  | "subheading"
  | "paragraph"
  | "image"
  | "quote"
  | "list"
  | "callout"
  | "divider";

export interface ProductContentBlock {
  id?: string;
  type: ProductContentBlockType;
  text?: string | null;
  image?: string | null;
  imageUrl?: string | null;
  caption?: string | null;
  sortOrder?: number;
}

export type PricingStrategy =
  | "fifo"
  | "latest"
  | "average"
  | "lifo"
  | "highest"
  | "lowest";

export interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  /** Smaller thumbnail URL for cards, carousels, history, wishlist, and basket */
  thumbnailUrl?: string;
  /** Extra gallery images (already normalized to displayable src) */
  additionalImages?: string[];
  rating: number;
  reviewCount?: number;
  category: string;
  /** Numeric category id from backend (used for category attributes & related lookups) */
  categoryId?: number;
  isFavorite?: boolean;
  isNew?: boolean;
  /** Creation date from backend (ISO string) — drives the "new" badge */
  createdAt?: string;
  badge?: string;
  description?: string;
  /** Highlighted bullet features shown on the product page */
  features?: string[];
  /** Key/value specification table (labels are already human readable) */
  specifications?: Record<string, string>;
  /** Seller / supplier name coming from the backend */
  supplierName?: string;
  /** Product warranty provider/title from backend */
  warrantyName?: string;
  /** Product warranty duration in months from backend */
  warrantyDurationMonths?: number;
  /** Formatted warranty display label (e.g. "گارانتی ۱۸ ماهه داریا همراه") */
  warrantyLabel?: string;
  /** Remaining stock quantity from backend */
  stockQuantity?: number;
  /** Backend stock boolean flag */
  isInStock?: boolean;
  /** Backend availability flag, e.g. "available" */
  availability?: string;
  // Additional fields for comparison
  brand?: string;
  model?: string;
  color?: string;
  specs?: Record<string, string | number | boolean>;
  /** Global facet: express / fast delivery fulfillment */
  isFastDelivery?: boolean;
  /** Global facet: seller rating (0–5) */
  sellerRating?: number;
  /** Raw attribute values keyed by attribute code or label (for dynamic facets) */
  attributes?: Record<string, string>;
  /** Typed EAV values from store-panel / backend */
  attributeValues?: ProductAttributeValue[];
  /** Selectable product variants (color, size, capacity, material, style, custom) */
  variants?: ProductVariant[];
  /** Product tags */
  tags?: string[];
  pricingStrategy?: PricingStrategy;
  hasIntroduction?: boolean;
  introSummary?: string;
  contentBlocks?: ProductContentBlock[];
  /** Provenance marker: 'api' for backend-sourced records, 'mock' for legacy/sample records. */
  source?: "api" | "mock";
  /** Explicit mock flag; mock products must never be rendered or sent to backend APIs. */
  isMock?: boolean;
}
