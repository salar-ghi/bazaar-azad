
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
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
import { MessageSquare, Star, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useReviewStore } from '@/store/reviewStore';
import { useUserStore } from '@/store/userStore';

interface ProductReviewsProps {
  productId: number;
}

const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  
  const user = useUserStore(state => state.user);
  const isAuthenticated = useUserStore(state => state.isAuthenticated);
  const reviews = useReviewStore(state => state.getProductReviews(productId));
  const addReview = useReviewStore(state => state.addReview);
  
  const form = useForm({
    defaultValues: {
      comment: '',
    },
  });
  
  const onSubmit = (data: { comment: string }) => {
    if (!isAuthenticated) {
      toast({
        title: "خطا",
        description: "برای ثبت دیدگاه ابتدا وارد حساب کاربری خود شوید.",
        variant: "destructive",
      });
      return;
    }
    
    addReview({
      productId,
      userId: user?.id || 0,
      userName: user?.name || "کاربر",
      userAvatar: user?.avatar,
      rating,
      comment: data.comment,
      isVerifiedPurchase: true, // In a real app, you'd check this
    });
    
    toast({
      title: "دیدگاه شما ثبت شد",
      description: "دیدگاه شما با موفقیت ثبت شد و پس از تایید نمایش داده خواهد شد.",
    });
    
    form.reset();
    setOpen(false);
  };
  
  // Helper function to format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return "امروز";
    } else if (diffInDays === 1) {
      return "دیروز";
    } else if (diffInDays < 7) {
      return `${diffInDays} روز پیش`;
    } else if (diffInDays < 30) {
      return `${Math.floor(diffInDays / 7)} هفته پیش`;
    } else if (diffInDays < 365) {
      return `${Math.floor(diffInDays / 30)} ماه پیش`;
    } else {
      return `${Math.floor(diffInDays / 365)} سال پیش`;
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              ثبت دیدگاه جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>ثبت دیدگاه جدید</DialogTitle>
              <DialogDescription>
                دیدگاه خود را درباره این محصول با دیگران به اشتراک بگذارید.
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-4">
              <div className="flex items-center justify-center mb-4">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none"
                    >
                      <Star 
                        className={`h-8 w-8 ${star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 fill-gray-300'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="comment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>دیدگاه شما</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={5}
                            placeholder="دیدگاه خود را بنویسید..."
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end">
                    <Button type="submit">ثبت دیدگاه</Button>
                  </div>
                </form>
              </Form>
            </div>
          </DialogContent>
        </Dialog>
        <div className="text-sm text-gray-600">{reviews.length} دیدگاه</div>
      </div>
      
      <div className="space-y-4">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <Card key={review.id} className="border rounded-lg overflow-hidden">
              <CardContent className="p-4">
                <div className="flex justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < Math.floor(review.rating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                      />
                    ))}
                    <span className="text-sm">{review.rating}</span>
                  </div>
                  <div className="text-sm text-gray-600">{formatDate(review.date)}</div>
                </div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    {review.userAvatar ? (
                      <img 
                        src={review.userAvatar} 
                        alt={review.userName} 
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="h-4 w-4 text-gray-500" />
                      </div>
                    )}
                    <div className="text-sm text-gray-500">{review.userName}</div>
                  </div>
                  {review.isVerifiedPurchase && (
                    <div className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded">خریدار محصول</div>
                  )}
                </div>
                <p className="text-sm text-gray-800">{review.comment}</p>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-10 bg-gray-50 rounded-lg">
            <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">هنوز دیدگاهی برای این محصول ثبت نشده است.</p>
            <p className="text-sm text-gray-400 mt-1">اولین نفری باشید که دیدگاه خود را ثبت می‌کند.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductReviews;
