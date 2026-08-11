
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MessageSquare, Star, User, ThumbsUp, CheckCircle, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useReviewStore } from '@/store/reviewStore';
import { useUserStore } from '@/store/userStore';
import { cn } from '@/lib/utils';

interface ProductReviewsProps {
  productId: number;
}

const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  
  const user = useUserStore(state => state.user);
  const isAuthenticated = useUserStore(state => state.isAuthenticated);
  const allReviews = useReviewStore(state => state.reviews);
  const addReview = useReviewStore(state => state.addReview);
  
  // Derive reviews and average rating from state to avoid infinite loops
  const reviews = allReviews[productId] || [];
  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length 
    : 0;
  
  const form = useForm({
    defaultValues: {
      comment: '',
    },
  });
  
  // Calculate rating distribution
  const getRatingDistribution = () => {
    const distribution = [0, 0, 0, 0, 0]; // 5, 4, 3, 2, 1 stars
    reviews.forEach(review => {
      const starIndex = 5 - Math.ceil(review.rating);
      if (starIndex >= 0 && starIndex < 5) {
        distribution[starIndex]++;
      }
    });
    return distribution;
  };
  
  const ratingDistribution = getRatingDistribution();
  
  const onSubmit = (data: { comment: string }) => {
    if (!isAuthenticated) {
      toast({
        title: "خطا",
        description: "برای ثبت دیدگاه ابتدا وارد حساب کاربری خود شوید.",
        variant: "destructive",
      });
      return;
    }
    
    if (!data.comment.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً دیدگاه خود را بنویسید.",
        variant: "destructive",
      });
      return;
    }
    
    addReview({
      productId,
      userId: typeof user?.id === "number" ? user.id : Number(user?.id) || 0,
      userName: user?.name || "کاربر",
      userAvatar: user?.avatar,
      rating,
      comment: data.comment,
      isVerifiedPurchase: true,
    });
    
    toast({
      title: "دیدگاه شما ثبت شد",
      description: "دیدگاه شما با موفقیت ثبت شد.",
    });
    
    form.reset();
    setOpen(false);
    setRating(5);
  };
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "امروز";
    if (diffInDays === 1) return "دیروز";
    if (diffInDays < 7) return `${diffInDays} روز پیش`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} هفته پیش`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} ماه پیش`;
    return `${Math.floor(diffInDays / 365)} سال پیش`;
  };
  
  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return "عالی";
    if (rating >= 4) return "خیلی خوب";
    if (rating >= 3) return "خوب";
    if (rating >= 2) return "متوسط";
    return "ضعیف";
  };
  
  return (
    <div className="space-y-8">
      {/* Header with rating summary and add review button */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Rating Summary Card */}
        <Card className="md:col-span-1 bg-gradient-to-br from-primary/5 via-white to-secondary/5 border-0 shadow-lg">
          <CardContent className="p-6 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 shadow-lg mb-4">
              <span className="text-3xl font-black text-white">
                {averageRating > 0 ? averageRating.toFixed(1) : '-'}
              </span>
            </div>
            <div className="flex justify-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-5 w-5",
                    star <= Math.round(averageRating)
                      ? "text-amber-400 fill-amber-400"
                      : "text-gray-300"
                  )}
                />
              ))}
            </div>
            <p className="text-base sm:text-lg font-bold text-gray-700">
              {averageRating > 0 ? getRatingLabel(averageRating) : 'بدون امتیاز'}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              بر اساس {reviews.length} دیدگاه
            </p>
          </CardContent>
        </Card>
        
        {/* Rating Distribution */}
        <Card className="md:col-span-1 border-0 shadow-lg">
          <CardContent className="p-6">
            <h4 className="text-sm sm:text-base font-semibold sm:font-bold text-gray-700 mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              توزیع امتیازات
            </h4>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((star, index) => {
                const count = ratingDistribution[index];
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                
                return (
                  <div key={star} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-10 sm:w-12">
                      <span className="text-xs sm:text-sm font-medium text-gray-600">{star}</span>
                      <Star className="h-3 w-3 sm:h-3 sm:w-3 text-amber-400 fill-amber-400" />
                    </div>
                    <Progress 
                      value={percentage} 
                      className="flex-1 h-2 bg-gray-100"
                    />
                    <span className="text-xs text-gray-500 w-8">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        
        {/* Add Review Card */}
        <Card className="md:col-span-1 border-0 shadow-lg bg-gradient-to-br from-white to-primary/5">
          <CardContent className="p-6 flex flex-col items-center justify-center h-full">
            <MessageSquare className="h-12 w-12 text-primary/20 mb-4" />
            <h4 className="text-sm sm:text-base font-semibold sm:font-bold text-gray-700 mb-2">نظر شما چیست؟</h4>
            <p className="text-xs sm:text-sm text-gray-500 text-center mb-4">
              تجربه خود را با دیگران به اشتراک بگذارید
            </p>
            
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-full px-6 bg-gradient-to-r from-primary to-primary/90 font-bold text-xs sm:text-sm">
                  <MessageSquare className="h-4 w-4 ml-2" />
                  ثبت دیدگاه
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Star className="h-5 w-5 text-amber-500" />
                    ثبت دیدگاه جدید
                  </DialogTitle>
                  <DialogDescription className="text-xs sm:text-sm">
                    دیدگاه خود را درباره این محصول با دیگران به اشتراک بگذارید.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="py-4">
                  <div className="text-center mb-6">
                    <p className="text-xs sm:text-sm text-gray-500 mb-3">امتیاز شما به این محصول</p>
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoveredRating(star)}
                          onMouseLeave={() => setHoveredRating(0)}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star 
                            className={cn(
                              "h-10 w-10 transition-colors",
                              star <= (hoveredRating || rating)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-gray-300'
                            )} 
                          />
                        </button>
                      ))}
                    </div>
                    <p className="text-sm font-medium text-primary mt-2">
                      {getRatingLabel(hoveredRating || rating)}
                    </p>
                  </div>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="comment"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs sm:text-sm">دیدگاه شما</FormLabel>
                            <FormControl>
                              <Textarea
                                rows={5}
                                placeholder="تجربه خود را از استفاده این محصول بنویسید..."
                                className="resize-none rounded-xl text-xs sm:text-sm"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)} className="text-xs sm:text-sm">
                          انصراف
                        </Button>
                        <Button type="submit" className="bg-gradient-to-r from-primary to-primary/90 text-xs sm:text-sm">
                          ثبت دیدگاه
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
      
      {/* Reviews List */}
      <div className="space-y-4">
        <h4 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          دیدگاه کاربران ({reviews.length})
        </h4>
        
        {reviews.length > 0 ? (
          <div className="grid gap-4">
            {reviews.map((review, index) => (
              <Card 
                key={review.id} 
                className="border-0 shadow-md hover:shadow-lg transition-shadow overflow-hidden"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-0">
                  <div className="flex">
                    {/* Rating bar */}
                    <div className={cn(
                      "w-2 shrink-0",
                      review.rating >= 4 ? "bg-gradient-to-b from-emerald-400 to-emerald-500" :
                      review.rating >= 3 ? "bg-gradient-to-b from-amber-400 to-amber-500" :
                      "bg-gradient-to-b from-rose-400 to-rose-500"
                    )} />
                    
                    <div className="flex-1 p-4 sm:p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {review.userAvatar ? (
                            <img 
                              src={review.userAvatar} 
                              alt={review.userName} 
                              className="h-10 w-10 sm:h-12 sm:w-12 rounded-full object-cover ring-2 ring-primary/10"
                            />
                          ) : (
                            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                              <User className="h-5 w-5 sm:h-6 sm:w-6 text-primary/50" />
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold sm:font-bold text-sm sm:text-base text-gray-800">{review.userName}</span>
                              {review.isVerifiedPurchase && (
                                <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                  <CheckCircle className="h-3 w-3" />
                                  خریدار
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] sm:text-xs text-gray-500">{formatDate(review.date)}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-3.5 w-3.5 sm:h-4 sm:w-4",
                                i < Math.floor(review.rating)
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-gray-300'
                              )}
                            />
                          ))}
                          <span className="text-xs sm:text-sm font-bold text-gray-700 mr-1">{review.rating}</span>
                        </div>
                      </div>
                      
                      {/* Comment */}
                      <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{review.comment}</p>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                        <Button variant="ghost" size="sm" className="text-gray-500 hover:text-primary text-xs sm:text-sm">
                          <ThumbsUp className="h-4 w-4 ml-1" />
                          مفید بود
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-0 shadow-lg bg-gradient-to-br from-gray-50 to-white">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-10 w-10 text-gray-400" />
              </div>
              <h4 className="text-base sm:text-lg font-bold text-gray-700 mb-2">هنوز دیدگاهی ثبت نشده</h4>
              <p className="text-sm sm:text-base text-gray-500 mb-4">اولین نفری باشید که دیدگاه خود را ثبت می‌کند</p>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-full px-6 text-xs sm:text-sm">
                    ثبت اولین دیدگاه
                  </Button>
                </DialogTrigger>
              </Dialog>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ProductReviews;
