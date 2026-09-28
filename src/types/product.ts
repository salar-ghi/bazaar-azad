
export interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  /** Extra gallery images (already normalized to displayable src) */
  additionalImages?: string[];
  rating: number;
  reviewCount?: number;
  category: string;
  /** Numeric category id from backend (used for related-product lookups) */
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
  /** Remaining stock quantity from backend */
  stockQuantity?: number;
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
  /** Raw attribute values keyed by attribute key (for dynamic facets) */
  attributes?: Record<string, string>;
}
