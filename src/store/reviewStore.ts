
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
    // Mock data for supermarket products
    101: [
      {
        id: 101,
        productId: 101,
        userId: 4,
        userName: 'زهرا احمدی',
        userAvatar: 'https://i.pravatar.cc/150?img=9',
        rating: 5,
        comment: 'شیر خیلی تازه و خوشمزه بود. بسته‌بندی هم عالی. حتماً دوباره می‌خرم.',
        date: '2024-12-20',
        isVerifiedPurchase: true,
      },
      {
        id: 102,
        productId: 101,
        userId: 5,
        userName: 'رضا علوی',
        userAvatar: 'https://i.pravatar.cc/150?img=11',
        rating: 4,
        comment: 'کیفیت خوبی داشت. قیمتش هم مناسب بود.',
        date: '2024-12-18',
        isVerifiedPurchase: true,
      }
    ],
    102: [
      {
        id: 103,
        productId: 102,
        userId: 6,
        userName: 'فاطمه زارعی',
        userAvatar: 'https://i.pravatar.cc/150?img=16',
        rating: 5,
        comment: 'ماست یونانی فوق‌العاده! خیلی خامه‌ای و خوشمزه است. برای صبحانه عالیه.',
        date: '2024-12-22',
        isVerifiedPurchase: true,
      },
      {
        id: 104,
        productId: 102,
        userId: 7,
        userName: 'محمد حسینی',
        rating: 4.5,
        comment: 'طعم خیلی خوبی داره. پیشنهاد می‌کنم.',
        date: '2024-12-15',
        isVerifiedPurchase: true,
      },
      {
        id: 105,
        productId: 102,
        userId: 8,
        userName: 'سارا موسوی',
        userAvatar: 'https://i.pravatar.cc/150?img=23',
        rating: 5,
        comment: 'بهترین ماست یونانی که تا حالا خوردم!',
        date: '2024-12-10',
        isVerifiedPurchase: true,
      }
    ],
    103: [
      {
        id: 106,
        productId: 103,
        userId: 9,
        userName: 'حسین نجفی',
        userAvatar: 'https://i.pravatar.cc/150?img=33',
        rating: 5,
        comment: 'پنیر گودا عالی! طعم و بافتش فوق‌العاده است.',
        date: '2024-12-19',
        isVerifiedPurchase: true,
      }
    ],
    110: [
      {
        id: 107,
        productId: 110,
        userId: 10,
        userName: 'نگار کاظمی',
        userAvatar: 'https://i.pravatar.cc/150?img=44',
        rating: 5,
        comment: 'مرغ بسیار تازه و با کیفیت بود. بسته‌بندی بهداشتی داشت.',
        date: '2024-12-21',
        isVerifiedPurchase: true,
      },
      {
        id: 108,
        productId: 110,
        userId: 11,
        userName: 'علیرضا صادقی',
        rating: 4,
        comment: 'کیفیت خوبی داشت اما قیمتش کمی بالا بود.',
        date: '2024-12-17',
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
