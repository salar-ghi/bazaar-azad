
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
  reviews: {
    // Mock data for product with ID 2
    2: [
      {
        id: 1,
        productId: 2,
        userId: 1,
        userName: 'علی رضایی',
        userAvatar: 'https://i.pravatar.cc/150?img=1',
        rating: 4.5,
        comment: 'عالی بود! من از خریدم کاملا راضی هستم. سرعت پردازش فوق‌العاده است و برای بازی‌های سنگین بدون هیچ مشکلی کار می‌کند. صفحه نمایش کیفیت بالایی دارد و رنگ‌ها بسیار طبیعی هستند.',
        date: '2023-07-15',
        isVerifiedPurchase: true,
      },
      {
        id: 2,
        productId: 2,
        userId: 2,
        userName: 'مریم محمدی',
        userAvatar: 'https://i.pravatar.cc/150?img=5',
        rating: 5,
        comment: 'بهترین لپ تاپی که تا به حال داشتم. طراحی زیبا، عملکرد قدرتمند و خنک‌کننده مناسب. پیشنهاد می‌کنم.',
        date: '2023-08-20',
        isVerifiedPurchase: true,
      },
      {
        id: 3,
        productId: 2,
        userId: 3,
        userName: 'امیر کریمی',
        rating: 3.5,
        comment: 'در کل راضی کننده بود اما انتظار بیشتری داشتم. باتری زود تمام می‌شود و صدای فن هنگام بازی زیاد است.',
        date: '2023-09-05',
        isVerifiedPurchase: true,
      }
    ],
  },
  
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
