import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toImageSrc } from '@/lib/base64';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface CartDrawerContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CartDrawerContent: React.FC<CartDrawerContentProps> = ({ open, onOpenChange }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const items = useBasketStore((state) => state.items);
  const updateQuantity = useBasketStore((state) => state.updateQuantity);
  const removeItem = useBasketStore((state) => state.removeItem);
  const getTotalPrice = useBasketStore((state) => state.getTotalPrice);
  const getItemsCount = useBasketStore((state) => state.getItemsCount);

  const itemsCount = getItemsCount();
  const totalPrice = getTotalPrice();

  const handleCheckout = () => {
    onOpenChange(false);
    navigate('/checkout');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10">
              <ShoppingCart className="h-5 w-5 text-primary" />
            </div>
            سبد خرید
            {itemsCount > 0 && (
              <Badge className="bg-primary/10 text-primary font-bold">
                {itemsCount} کالا
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-4">
              <Package className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-2">سبد خرید خالی است</h3>
            <p className="text-sm text-gray-500 mb-4">
              محصولات مورد علاقه خود را به سبد اضافه کنید
            </p>
            <SheetClose asChild>
              <Link to="/">
                <Button className="rounded-full px-6">مشاهده محصولات</Button>
              </Link>
            </SheetClose>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 py-4">
              <div dir="rtl" className="space-y-4">
                {items.map((item) => {
                  const isDiscount = item.discountPrice && item.discountPrice < item.price;
                  const itemPrice = item.discountPrice || item.price;

                  return (
                    <div
                      key={item.id}
                      className="group flex gap-2 p-2 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 hover:shadow-md transition-all"
                    >
                      <Link to={`/product/${item.id}`} className="shrink-0">
                        <SheetClose asChild>
                          <img
                            src={toImageSrc(item.thumbnailUrl || item.image)}
                            alt={item.name}
                            width={80}
                            height={80}
                            loading="lazy"
                            decoding="async"
                            className="w-20 h-20 object-cover rounded-lg shadow-sm"
                          />
                        </SheetClose>
                      </Link>

                      <div className="flex-1 min-w-0">
                        <SheetClose asChild>
                          <Link to={`/product/${item.id}`}>
                            <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 hover:text-primary transition-colors">
                              {item.name}
                            </h4>
                          </Link>
                        </SheetClose>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="space-y-0.5">
                            {isDiscount && (
                              <span className="text-xs text-gray-400 line-through block">
                                {item.price.toLocaleString()}
                              </span>
                            )}
                            <span className="text-sm font-bold text-primary">
                              {itemPrice.toLocaleString()} تومان
                            </span>
                          </div>

                          <div className="flex items-center gap-1 bg-gray-100 rounded-full p-0.5">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 rounded-full hover:bg-white"
                              onClick={() =>
                                void updateQuantity(item.id, item.quantity - 1).catch((err) =>
                                  toast({
                                    title: 'خطا در به‌روزرسانی سبد خرید',
                                    description: formatBasketErrorMessage(err),
                                    variant: 'destructive',
                                  }),
                                )
                              }
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 rounded-full hover:bg-white"
                              onClick={() =>
                                void updateQuantity(item.id, item.quantity + 1).catch((err) =>
                                  toast({
                                    title: 'خطا در به‌روزرسانی سبد خرید',
                                    description: formatBasketErrorMessage(err),
                                    variant: 'destructive',
                                  }),
                                )
                              }
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 h-7 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-50 p-0"
                          onClick={() =>
                            void removeItem(item.id).catch((err) =>
                              toast({
                                title: 'خطا در حذف از سبد خرید',
                                description: formatBasketErrorMessage(err),
                                variant: 'destructive',
                              }),
                            )
                          }
                        >
                          <Trash2 className="h-3 w-3 ml-1" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <SheetFooter className="border-t pt-4 flex-col gap-3">
              <div className="w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5">
                <span className="text-sm text-gray-600">جمع کل:</span>
                <span className="text-sm font-black bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  {totalPrice.toLocaleString()} تومان
                </span>
              </div>

              <div className="w-full grid grid-cols-2 gap-2">
                <SheetClose asChild>
                  <Link to="/basket" className="w-full">
                    <Button variant="outline" className="w-full rounded-xl">
                      مشاهده سبد
                    </Button>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Button
                    className="w-full rounded-xl bg-gradient-to-r from-primary to-primary/90 font-bold"
                    onClick={handleCheckout}
                  >
                    پرداخت
                  </Button>
                </SheetClose>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawerContent;
