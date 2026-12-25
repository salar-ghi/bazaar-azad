import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MessageSquare,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';
import {
  ReviewApiError,
  fetchProductReviews,
  submitProductReview,
  type ProductReviewItem,
} from '@/lib/services/reviewService';
import { cn } from '@/lib/utils';

interface ProductReviewsProps {
  productId: number;
}

const PAGE_SIZE = 10;

interface ReviewFormValues {
  title: string;
  comment: string;
}

const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [pendingReviews, setPendingReviews] = useState<ProductReviewItem[]>([]);

  const user = useUserStore((state) => state.user);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const form = useForm<ReviewFormValues>({
    defaultValues: {
      title: '',
      comment: '',
    },
  });

  const {
    data: reviewsData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['product-reviews', productId, page],
    enabled: Number.isInteger(productId) && productId > 0,
    queryFn: ({ signal }) => fetchProductReviews(productId, page, PAGE_SIZE, signal),
    staleTime: 60 * 1000,
    retry: 1,
  });

  const approvedReviews = reviewsData?.reviews ?? [];
  const averageRating = reviewsData?.averageRating ?? 0;
  const totalApprovedCount = reviewsData?.totalApprovedCount ?? approvedReviews.length;
  const totalPages = Math.max(1, Math.ceil(totalApprovedCount / PAGE_SIZE));

  const distributionList = useMemo(() => {
    const dist = reviewsData?.ratingDistribution ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    return [5, 4, 3, 2, 1].map((star) => {
      const count = dist[star] ?? 0;
      const percentage = totalApprovedCount > 0 ? (count / totalApprovedCount) * 100 : 0;
      return { star, count, percentage };
    });
  }, [reviewsData?.ratingDistribution, totalApprovedCount]);

  const mutation = useMutation({
    mutationFn: (values: ReviewFormValues) =>
      submitProductReview(productId, {
        rating,
        title: values.title,
        comment: values.comment,
      }),
    onSuccess: (res, values) => {
      const localPending: ProductReviewItem = {
        id: res.review?.id ?? `pending-${Date.now()}`,
        productId,
        userName: user?.name || user?.username || 'شما',
        userAvatar: user?.avatar,
        rating,
        title: values.title.trim() || undefined,
        comment: values.comment.trim(),
        createdAt: new Date().toISOString(),
        isVerifiedPurchase: res.review?.isVerifiedPurchase ?? false,
        status: 'pending',
      };
      setPendingReviews((prev) => [localPending, ...prev]);

      toast({
        title: 'دیدگاه شما ثبت شد',
        description:
          'دیدگاه شما ثبت شد و پس از بررسی و تایید مدیر در صفحه محصول نمایش داده می‌شود.',
      });

      form.reset();
      setRating(5);
      setOpen(false);
    },
    onError: (err) => {
      if (err instanceof ReviewApiError && err.status === 401) {
        setOpen(false);
        toast({
          title: 'نیاز به ورود به حساب کاربری',
          description: 'برای ثبت دیدگاه ابتدا وارد حساب کاربری خود شوید.',
          variant: 'destructive',
        });
        navigate(`/auth/login?redirect=${encodeURIComponent(`/product/${productId}`)}`);
        return;
      }
      toast({
        title: 'خطا در ثبت دیدگاه',
        description:
          err instanceof Error ? err.message : 'لطفاً دوباره تلاش کنید.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ReviewFormValues) => {
    if (!isAuthenticated) {
      setOpen(false);
      toast({
        title: 'نیاز به ورود به حساب کاربری',
        description: 'برای ثبت دیدگاه ابتدا وارد حساب کاربری خود شوید.',
        variant: 'destructive',
      });
      navigate(`/auth/login?redirect=${encodeURIComponent(`/product/${productId}`)}`);
      return;
    }

    if (!data.comment.trim()) {
      toast({
        title: 'خطا',
        description: 'لطفاً متن دیدگاه خود را بنویسید.',
        variant: 'destructive',
      });
      return;
    }

    mutation.mutate(data);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return '';
    const diffInDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffInDays <= 0) return 'امروز';
    if (diffInDays === 1) return 'دیروز';
    if (diffInDays < 7) return `${diffInDays.toLocaleString('fa-IR')} روز پیش`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7).toLocaleString('fa-IR')} هفته پیش`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30).toLocaleString('fa-IR')} ماه پیش`;
    return `${Math.floor(diffInDays / 365).toLocaleString('fa-IR')} سال پیش`;
  };

  const getRatingLabel = (value: number) => {
    if (value >= 4.5) return 'عالی';
    if (value >= 4) return 'خیلی خوب';
    if (value >= 3) return 'خوب';
    if (value >= 2) return 'متوسط';
    return 'ضعیف';
  };

  const renderReviewDialogContent = () => (
    <DialogContent dir="rtl" className="sm:max-w-md">
      <DialogHeader className="text-right">
        <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
          <Star className="h-5 w-5 text-amber-500" />
          ثبت دیدگاه جدید
        </DialogTitle>
        <DialogDescription className="text-xs sm:text-sm">
          دیدگاه شما پس از بررسی و تایید مدیر در صفحه محصول نمایش داده می‌شود.
        </DialogDescription>
      </DialogHeader>

      <div className="py-2">
        <div className="text-center mb-5">
          <p className="text-xs sm:text-sm text-muted-foreground mb-2">امتیاز شما به این محصول</p>
          <div className="flex justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                aria-label={`امتیاز ${star}`}
                className="focus:outline-none transition-transform hover:scale-110"
              >
                <Star
                  className={cn(
                    'h-8 w-8 transition-colors',
                    star <= (hoveredRating || rating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-300',
                  )}
                />
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-primary mt-1.5">
            {getRatingLabel(hoveredRating || rating)}
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs sm:text-sm">عنوان دیدگاه (اختیاری)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="خلاصه نظر شما..."
                      maxLength={120}
                      className="rounded-xl text-xs sm:text-sm"
                      disabled={mutation.isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs sm:text-sm">متن دیدگاه</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="تجربه خود را از استفاده این محصول بنویسید..."
                      className="resize-none rounded-xl text-xs sm:text-sm"
                      disabled={mutation.isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpen(false)}
                disabled={mutation.isPending}
              >
                انصراف
              </Button>
              <Button type="submit" size="sm" disabled={mutation.isPending} className="gap-1.5">
                {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                ثبت دیدگاه
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DialogContent>
  );

  const renderReviewCard = (review: ProductReviewItem, isPending = false) => (
    <Card
      key={`${isPending ? 'pending-' : ''}${review.id}`}
      className={cn(
        'border shadow-sm overflow-hidden',
        isPending ? 'border-amber-200 bg-amber-50/40' : 'border-slate-100',
      )}
    >
      <CardContent className="p-0">
        <div className="flex">
          <div
            className={cn(
              'w-1.5 shrink-0',
              isPending
                ? 'bg-amber-400'
                : review.rating >= 4
                  ? 'bg-emerald-500'
                  : review.rating >= 3
                    ? 'bg-amber-400'
                    : 'bg-rose-500',
            )}
          />

          <div className="flex-1 p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {review.userAvatar ? (
                  <img
                    src={review.userAvatar}
                    alt={review.userName}
                    width={36}
                    height={36}
                    loading="lazy"
                    decoding="async"
                    className="h-9 w-9 rounded-full object-cover ring-1 ring-primary/10 shrink-0"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-primary/70" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-xs sm:text-sm text-gray-800 truncate">
                      {review.userName}
                    </span>
                    {isPending && (
                      <Badge
                        variant="outline"
                        className="text-[10px] px-2 py-0 border-amber-300 bg-amber-100 text-amber-800 gap-1"
                      >
                        <Clock className="h-2.5 w-2.5" />
                        در انتظار تایید
                      </Badge>
                    )}
                    {!isPending && review.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle className="h-2.5 w-2.5" />
                        خریدار
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] sm:text-[11px] text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-full shrink-0">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-gray-700 tabular-nums">
                  {review.rating.toLocaleString('fa-IR')}
                </span>
              </div>
            </div>

            {review.title && (
              <h5 className="text-xs sm:text-sm font-bold text-slate-800 mb-1">
                {review.title}
              </h5>
            )}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {review.comment}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6" dir="rtl">
      {/* Summary & CTA */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary/5 via-white to-secondary/5 border shadow-sm">
          <CardContent className="p-4 sm:p-5 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 shadow-sm mb-3">
              <span className="text-xl font-bold text-white tabular-nums">
                {averageRating > 0 ? averageRating.toFixed(1) : '-'}
              </span>
            </div>
            <div className="flex justify-center gap-0.5 mb-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-4 w-4',
                    star <= Math.round(averageRating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-300',
                  )}
                />
              ))}
            </div>
            <p className="text-sm font-bold text-gray-700">
              {averageRating > 0 ? getRatingLabel(averageRating) : 'بدون امتیاز'}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              بر اساس {totalApprovedCount.toLocaleString('fa-IR')} دیدگاه تایید شده
            </p>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <h4 className="text-xs sm:text-sm font-bold text-gray-700 mb-3 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-500" />
              توزیع امتیازات
            </h4>
            <div className="space-y-2">
              {distributionList.map(({ star, count, percentage }) => (
                <div key={star} className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 w-8">
                    <span className="text-xs font-medium text-gray-600 tabular-nums">
                      {star.toLocaleString('fa-IR')}
                    </span>
                    <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  </div>
                  <Progress value={percentage} className="flex-1 h-1.5 bg-gray-100" />
                  <span className="text-[11px] text-muted-foreground w-6 text-left tabular-nums">
                    {count.toLocaleString('fa-IR')}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm bg-gradient-to-br from-white to-primary/5">
          <CardContent className="p-4 sm:p-5 flex flex-col items-center justify-center h-full text-center">
            <MessageSquare className="h-8 w-8 text-primary/30 mb-2.5" />
            <h4 className="text-sm font-bold text-gray-700 mb-1">نظر شما چیست؟</h4>
            <p className="text-[11px] sm:text-xs text-muted-foreground mb-3">
              تجربه خود را با دیگران به اشتراک بگذارید
            </p>

            {isAuthenticated ? (
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="rounded-xl px-4 text-xs font-bold gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" />
                    ثبت دیدگاه
                  </Button>
                </DialogTrigger>
                {renderReviewDialogContent()}
              </Dialog>
            ) : (
              <Button size="sm" variant="outline" className="rounded-xl px-4 text-xs" asChild>
                <Link to={`/auth/login?redirect=${encodeURIComponent(`/product/${productId}`)}`}>
                  ورود برای ثبت دیدگاه
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Author-only pending submissions from this session */}
      {pendingReviews.length > 0 && (
        <div className="space-y-2.5">
          {pendingReviews.map((review) => renderReviewCard(review, true))}
        </div>
      )}

      {/* Approved Reviews List */}
      <div className="space-y-3">
        <h4 className="text-sm sm:text-base font-bold text-gray-800 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" />
          دیدگاه کاربران ({totalApprovedCount.toLocaleString('fa-IR')})
        </h4>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((idx) => (
              <Card key={idx} className="border shadow-sm">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-2.5 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : isError ? (
          <Card className="border border-rose-100 bg-rose-50/40">
            <CardContent className="py-8 text-center space-y-3">
              <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
              <p className="text-xs sm:text-sm text-rose-700">
                دریافت دیدگاه‌ها از سرور با خطا مواجه شد.
              </p>
              <Button variant="outline" size="sm" onClick={() => void refetch()}>
                تلاش مجدد
              </Button>
            </CardContent>
          </Card>
        ) : approvedReviews.length > 0 ? (
          <>
            <div className="grid gap-3">
              {approvedReviews.map((review) => renderReviewCard(review, false))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 text-xs gap-1"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                  قبلی
                </Button>
                <span className="text-xs text-muted-foreground tabular-nums px-2">
                  صفحه {page.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 text-xs gap-1"
                >
                  بعدی
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card className="border shadow-sm bg-gradient-to-br from-gray-50 to-white">
            <CardContent className="py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="h-6 w-6 text-slate-400" />
              </div>
              <h4 className="text-sm font-bold text-gray-700 mb-1">هنوز دیدگاهی تایید نشده</h4>
              <p className="text-xs text-muted-foreground mb-4">
                اولین نفری باشید که دیدگاه خود را ثبت می‌کند.
              </p>
              {isAuthenticated ? (
                <Button size="sm" className="rounded-xl px-5 text-xs" onClick={() => setOpen(true)}>
                  ثبت اولین دیدگاه
                </Button>
              ) : (
                <Button size="sm" variant="outline" className="rounded-xl px-5 text-xs" asChild>
                  <Link to={`/auth/login?redirect=${encodeURIComponent(`/product/${productId}`)}`}>
                    ورود برای ثبت دیدگاه
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ProductReviews;
