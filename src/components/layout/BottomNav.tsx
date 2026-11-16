import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, ShoppingCart, Heart, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBasketStore } from '@/store/basketStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUserStore } from '@/store/userStore';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const categories = [
  { name: 'موبایل', link: '/category/mobile' },
  { name: 'لپ‌تاپ', link: '/category/laptop' },
  { name: 'کالای دیجیتال', link: '/category/electronics' },
  { name: 'عطر و ادکلن', link: '/category/perfume' },
  { name: 'آرایشی و بهداشتی', link: '/category/beauty' },
  { name: 'قهوه و نوشیدنی', link: '/category/coffee' },
  //{ name: 'ورزش و سلامت', link: '/category/sports' },
  //{ name: 'سوپرمارکت', link: '/supermarket' },
  //{ name: 'میوه و سبزیجات', link: '/category/vegetables' },
  { name: 'کتاب', link: '/category/books' },
  //{ name: 'اسباب‌بازی', link: '/category/toys' },
];

const itemBase =
  'flex flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-medium transition-colors';

const BottomNav = () => {
  const location = useLocation();
  const basketCount = useBasketStore((state) => state.items.length);
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const isActive = (path: string) => location.pathname === path;

  const Badge = ({ count }: { count: number }) =>
    count > 0 ? (
      <span className="absolute -top-1 left-2 min-w-[15px] h-[15px] px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
        {count}
      </span>
    ) : null;

  return (
    <>
      {/* spacer so page content is never hidden behind the bar */}
      <div className="h-16 md:hidden" aria-hidden />

      <nav
        dir="rtl"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-border/60 bg-background/85 backdrop-blur-xl shadow-[0_-4px_20px_-8px_hsl(var(--foreground)/0.25)]"
      >
        <div className="flex items-stretch px-1 pb-[env(safe-area-inset-bottom)]">
          <Link
            to="/"
            className={cn(itemBase, isActive('/') ? 'text-primary' : 'text-muted-foreground')}
          >
            <Home className="h-5 w-5" />
            خانه
          </Link>

          <Sheet>
            <SheetTrigger className={cn(itemBase, 'text-muted-foreground')}>
              <LayoutGrid className="h-5 w-5" />
              دسته‌بندی
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl max-h-[75vh] overflow-y-auto" dir="rtl">
              <SheetHeader className="text-right">
                <SheetTitle className="text-base">دسته‌بندی کالاها</SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {categories.map((c) => (
                  <Link
                    key={c.link}
                    to={c.link}
                    className="rounded-xl border border-border/60 bg-muted/40 px-3 py-3 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <Link
            to="/basket"
            className={cn(itemBase, 'relative', isActive('/basket') ? 'text-primary' : 'text-muted-foreground')}
          >
            <span className="relative">
              <ShoppingCart className="h-5 w-5" />
              <Badge count={basketCount} />
            </span>
            سبد خرید
          </Link>

          <Link
            to="/wishlist"
            className={cn(itemBase, 'relative', isActive('/wishlist') ? 'text-primary' : 'text-muted-foreground')}
          >
            <span className="relative">
              <Heart className="h-5 w-5" />
              <Badge count={wishlistCount} />
            </span>
            علاقه‌مندی
          </Link>

          <Link
            to={isAuthenticated ? '/user/profile' : '/auth/login'}
            className={cn(
              itemBase,
              location.pathname.startsWith('/user') || location.pathname.startsWith('/auth')
                ? 'text-primary'
                : 'text-muted-foreground',
            )}
          >
            <User className="h-5 w-5" />
            {isAuthenticated ? 'پروفایل' : 'ورود'}
          </Link>
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
