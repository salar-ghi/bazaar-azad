
export interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  rating: number;
  reviewCount?: number;
  category: string;
  isFavorite?: boolean;
  isNew?: boolean;
  badge?: string;
  description?: string;
  // Additional fields for comparison
  brand?: string;
  model?: string;
  color?: string;
  specs?: Record<string, string | number | boolean>;
}
