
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
  badge?: string;
  description?: string;
  /** Highlighted bullet features shown on the product page */
  features?: string[];
  /** Key/value specification table */
  specifications?: Record<string, string>;
  // Additional fields for comparison
  brand?: string;
  model?: string;
  color?: string;
  specs?: Record<string, string | number | boolean>;
}
