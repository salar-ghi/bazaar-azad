import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchReviewsByProductId, postReview, type ApiProductReview } from '@/lib/api';

export interface ProductReview {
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

function mapApiReview(r: ApiProductReview & Record<string, any>): ProductReview {
  return {
    id: Number(r.id ?? 0),
    productId: Number(r.productId ?? 0),
    userId: Number(r.userId ?? 0),
    userName: String(r.userName ?? r.user?.username ?? 'کاربر'),
    userAvatar: r.userAvatar ?? r.user?.avatar,
    rating: Number(r.rating ?? 0),
    comment: String(r.comment ?? ''),
    date: String(r.createdAt ?? r.date ?? new Date().toISOString()),
    isVerifiedPurchase: Boolean(r.isVerifiedPurchase ?? true),
  };
}

/** Reads product reviews from the backend (`/api/Product/reviews/search/product`). */
export function useProductReviews(productId: number | undefined) {
  return useQuery<ProductReview[]>({
    queryKey: ['product-reviews', productId],
    enabled: !!productId,
    queryFn: async ({ signal }) => {
      const rows = await fetchReviewsByProductId(Number(productId), signal);
      return (Array.isArray(rows) ? rows : []).map(mapApiReview);
    },
    staleTime: 60 * 1000,
    retry: 1,
  });
}

/** Posts a review/comment to the backend for authenticated users. */
export function useCreateReview(productId: number | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      rating: number;
      comment: string;
      userId?: number | string;
      userName?: string;
    }) =>
      postReview({
        productId: Number(productId),
        rating: input.rating,
        comment: input.comment,
        userId: input.userId,
        userName: input.userName,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['product-reviews', productId] }),
  });
}
