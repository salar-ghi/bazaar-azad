
export interface Product {
  id: number;
  name: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  image: string;
  rating: number;
  category: string;
  isFavorite?: boolean;
  isNew?: boolean;
  description?: string;
  // Additional fields for comparison
  brand?: string;
  model?: string;
  color?: string;
  specs?: Record<string, string | number | boolean>;
}
