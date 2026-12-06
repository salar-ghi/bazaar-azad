
import { create } from 'zustand';

export interface Review {
  id: number;
  productId: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  date: string;
  isVerifiedPurchase: boolean;
}

interface ReviewStore {
  reviews: Record<number, Review[]>; // productId -> reviews
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  getProductReviews: (productId: number) => Review[];
  getAverageRating: (productId: number) => number;
}

export const useReviewStore = create<ReviewStore>((set, get) => ({
  reviews: {},
  
  addReview: (reviewData) => {
    set((state) => {
      const newReview: Review = {
        ...reviewData,
        id: Date.now(),
        date: new Date().toISOString().split('T')[0],
      };
      
      const productReviews = state.reviews[reviewData.productId] || [];
      
      return {
        reviews: {
          ...state.reviews,
          [reviewData.productId]: [...productReviews, newReview],
        }
      };
    });
  },
  
  getProductReviews: (productId) => {
    return get().reviews[productId] || [];
  },
  
  getAverageRating: (productId) => {
    const reviews = get().reviews[productId] || [];
    if (reviews.length === 0) return 0;
    
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return sum / reviews.length;
  },
}));
