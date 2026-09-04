import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import shopHubLogo from '@/assets/shophub-logo.png';
import {
  Search,
  User,
  Menu,
  X,
  LogOut,
  Settings,
  UserCircle,
  ListOrdered,
  Heart,
  Flame,
  Tag,
  Zap,
  HelpCircle,
  Truck,
  Phone,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerClose,
} from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUserStore } from '@/store/userStore';
import CartDrawer from './CartDrawer';
import CompareFloatingBar from './CompareFloatingBar';
import MegaMenu from './MegaMenu';

const mobileCategories = [
  { title: 'کالای دیجیتال', url: '/category/electronics' },
  { title: 'مد و پوشاک', url: '/category/fashion' },
  { title: 'آرایشی و بهداشتی', url: '/category/beauty' },
  { title: 'خانه و آشپزخانه', url: '/category/home' },
  { title: 'ورزشی', url: '/category/sports' },
  { title: 'عطر و ادکلن', url: '/category/perfume' },
  { title: 'قهوه و کافی', url: '/category/coffee' },
  { title: 'اسباب‌بازی', url: '/category/toys' },
  { title: 'کتاب و لوازم التحریر', url: '/category/books' },
  { title: 'سوپرمارکت', url: '/supermarket' },
];

const quickLinks = [
  { title: 'شگفت‌انگیزها', url: '/category/electronics', icon: Zap, color: 'text-rose-500' },
  { title: 'سوپرمارکت', url: '/supermarket', icon: Flame, color: 'text-emerald-600' },
  { title: 'پرفروش‌ترین‌ها', url: '/category/electronics', icon: Tag, color: 'text-amber-600' },
  { title: 'تازه‌ها', url: '/category/electronics', icon: Flame, color: 'text-sky-600' },
  { title: 'لیست علاقه‌مندی', url: '/wishlist', icon: Heart, color: 'text-pink-500' },
];

const Navbar = () => {
  const isMobile = useIsMobile();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { user, isAuthenticated, logout } = useUserStore();

  const handleLogout = () => logout();

  return (
    <div className="sticky top-0 z-50">
      {/* Top utility strip — desktop only */}
      <div className="hidden lg:block bg-gradient-to-l from-primary/10 via-background to-secondary/10 border-b border-border/50 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between h-9 text-xs text-muted-foreground">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-primary" />
              ارسال سریع به سراسر کشور
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-secondary" />
              ارسال به تهران
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" />
              راهنمای خرید
            </Link>
            <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" />
              ۰۲۱-۹۱۰۰۰۰۰۰
            </Link>
            <Link to="/" className="hover:text-primary transition-colors">
              فروشنده شوید
            </Link>
          </div>
        </div>
      </div>

      {/* Main bar with glassmorphism */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-white/60 shadow-[0_4px_30px_-10px_rgba(0,0,0,0.1)]">
        <div className="container mx-auto py-3">
          <div className="flex items-center gap-4">
            {/* Mobile menu */}
            {false && isMobile && (
              <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <DrawerTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="h-[85vh] flex flex-col">
                  <div className="flex justify-between items-center p-4 border-b">
                    <Link
                      to="/"
                      className="flex items-center gap-2"
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      <img src={shopHubLogo} alt="ShopHub" className="h-8 w-8 object-contain" />
                      <span className="text-xl font-extrabold bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent">ShopHub</span>
                    </Link>
                    <DrawerClose asChild>
                      <Button variant="ghost" size="icon">
                        <X className="h-5 w-5" />
                      </Button>
                    </DrawerClose>
                  </div>
                  <div className="flex flex-col gap-1 p-4 overflow-y-auto">
                    {mobileCategories.map(category => (
                      <Link
                        key={category.title}
                        to={category.url}
                        className="p-3 hover:bg-muted rounded-md transition-colors"
                        onClick={() => setIsDrawerOpen(false)}
                      >
                        {category.title}
                      </Link>
                    ))}
                  </div>
                </DrawerContent>
              </Drawer>
            )}

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <img
                src={shopHubLogo}
                alt="ShopHub"
                width={36}
                height={36}
                className="h-9 w-9 object-contain drop-shadow-md"
              />
              <span className="text-xl font-extrabold bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent hidden sm:block tracking-tight">
                ShopHub
              </span>
            </Link>

            {/* Desktop mega menu */}
            <div className="hidden lg:block">
              <MegaMenu />
            </div>

            {/* Search bar */}
            <div className="relative flex-1 max-w-2xl">
              <Input
                type="text"
                placeholder="جستجو در میلیون‌ها کالا و فروشگاه..."
                className="h-11 rounded-xl bg-slate-50/80 border border-slate-200 focus-visible:ring-2 focus-visible:ring-primary/40 pr-11 text-sm"
              />
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>

            {/* Location — desktop */}
            <button className="hidden xl:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors px-3 py-2 rounded-lg hover:bg-slate-50">
              <MapPin className="h-4 w-4" />
              <span>تهران</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-1">
              {/* User */}
              <DropdownMenu dir='rtl'>
                <DropdownMenuTrigger asChild dir='rtl'>
                  <Button variant="ghost" size="icon" className="relative hidden md:inline-flex">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-36">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center justify-start gap-2 p-2">
                        <UserCircle className="h-4 w-4" />
                        <p className="font-medium text-sm">{user?.name}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/user/profile" className="cursor-pointer w-full flex items-center">
                          <Settings className="ml-2 h-4 w-4" />
                          <span>حساب کاربری</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/user/orders" className="cursor-pointer w-full flex items-center">
                          <ListOrdered className="ml-2 h-4 w-4" />
                          <span>سفارش‌های پیشین</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/user/favorites" className="cursor-pointer w-full flex items-center">
                          <Heart className="ml-2 h-4 w-4" />
                          <span>محصولات پسندیده</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                        <LogOut className="ml-2 h-4 w-4" />
                        <span>خروج</span>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/auth/login" className="cursor-pointer w-full">
                          ورود
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/auth/register" className="cursor-pointer w-full">
                          ثبت‌نام
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link to="/user/favorites" className="hidden sm:block">
                <Button variant="ghost" size="icon">
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>

              <div className="h-6 w-px bg-border mx-1 hidden sm:block" />

              <CartDrawer />
            </div>
          </div>

          {/* Quick links bar — desktop */}
          <div className="hidden lg:flex items-center gap-1 mt-3 pt-3 border-t border-slate-100 overflow-x-auto scrollbar-hide">
            {quickLinks.map(link => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.title}
                  to={link.url}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-700 hover:bg-slate-50 hover:text-primary transition-colors whitespace-nowrap"
                >
                  <Icon className={`h-4 w-4 ${link.color}`} />
                  <span>{link.title}</span>
                </Link>
              );
            })}
            <div className="h-5 w-px bg-border mx-2" />
            <Link
              to="/category/electronics"
              className="text-sm text-muted-foreground hover:text-primary transition-colors px-2 whitespace-nowrap"
            >
              موبایل
            </Link>
            <Link
              to="/category/laptop"
              className="text-sm text-muted-foreground hover:text-primary transition-colors px-2 whitespace-nowrap"
            >
              لپ‌تاپ
            </Link>
            <Link
              to="/category/perfume"
              className="text-sm text-muted-foreground hover:text-primary transition-colors px-2 whitespace-nowrap"
            >
              عطر و ادکلن
            </Link>
            <Link
              to="/category/books"
              className="text-sm text-muted-foreground hover:text-primary transition-colors px-2 whitespace-nowrap"
            >
              کتاب
            </Link>
            <Link
              to="/category/toys"
              className="text-sm text-muted-foreground hover:text-primary transition-colors px-2 whitespace-nowrap"
            >
              اسباب‌بازی
            </Link>
            <div className="flex-1" />
            <Link
              to="/"
              className="text-xs text-rose-600 font-semibold hover:underline whitespace-nowrap flex items-center gap-1 px-2"
            >
              <Flame className="h-3.5 w-3.5" />
              تخفیف‌های امروز
            </Link>
          </div>
        </div>
      </div>

      <CompareFloatingBar />
    </div>
  );
};

export default Navbar;
