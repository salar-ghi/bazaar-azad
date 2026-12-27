import React, { lazy, Suspense, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import bazarazadLogo from '@/assets/bazarazad-logo.png';
import { prefetchRoute } from '@/lib/route-prefetch';
import {
  Search,
  User,
  Heart,
  Flame,
  Tag,
  Zap,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUserStore } from '@/store/userStore';
import { useLocationStore } from '@/store/locationStore';
import CartDrawer from './CartDrawer';
import CompareFloatingBar from './CompareFloatingBar';
import MegaMenu from './MegaMenu';

const CitySelectorDialog = lazy(() => import('./CitySelectorDialog'));
const loadUserMenuDropdown = () => import('./UserMenuDropdown');
const UserMenuDropdown = lazy(loadUserMenuDropdown);

const quickLinks = [
  { title: 'شگفت‌انگیزها', url: '/category/electronics', icon: Zap, color: 'text-rose-500' },
  //{ title: 'سوپرمارکت', url: '/supermarket', icon: Flame, color: 'text-emerald-600' },
  { title: 'پرفروش‌ترین‌ها', url: '/category/electronics', icon: Tag, color: 'text-amber-600' },
  { title: 'تازه‌ها', url: '/category/electronics', icon: Flame, color: 'text-sky-600' },
  { title: 'لیست علاقه‌مندی', url: '/wishlist', icon: Heart, color: 'text-pink-500' },
];

const Navbar = () => {
  const { user, isAuthenticated, logout } = useUserStore();
  const city = useLocationStore((state) => state.city);
  const navigate = useNavigate();
  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const [userMenuLoaded, setUserMenuLoaded] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => logout();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate('/category/electronics');
      return;
    }
    navigate(`/category/electronics?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="sticky top-0 z-50">
      <div className="bg-background/90 backdrop-blur-xl border-b border-border/70 shadow-sm">
        <div className="container mx-auto px-3 md:px-4">
          <div className="flex h-14 items-center gap-2.5 md:gap-3">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <img
                src={bazarazadLogo}
                alt="bazarAzad"
                width={32}
                height={32}
                className="h-8 w-8 object-contain drop-shadow-sm"
              />
              <span className="hidden text-lg font-extrabold tracking-normal text-primary sm:block">
                bazarAzad
              </span>
            </Link>

            {/* Search bar */}
            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-3xl">
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در میلیون‌ها کالا و فروشگاه..."
                className="h-9 rounded-lg border-border bg-muted/70 pr-10 text-xs focus-visible:ring-2 focus-visible:ring-primary/30 md:text-sm"
              />
              <button
                type="submit"
                aria-label="جستجو"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            {/* Location — desktop */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCityDialogOpen(true)}
              aria-label="انتخاب شهر"
              className="hidden h-8 items-center gap-1 px-2 text-xs text-muted-foreground hover:text-foreground md:flex"
            >
              <MapPin className="h-4 w-4 text-primary" />
              <span className="max-w-[90px] truncate">{city}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>

            <div className="flex items-center gap-1">              

              <div className="h-6 w-px bg-border mx-1 hidden sm:block" />
              <CartDrawer />

              <Link to="/user/favorites" className="hidden sm:block">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Heart className="h-4.5 w-4.5" />
                </Button>
              </Link>

              {/* User */}
              {userMenuLoaded ? (
                <Suspense
                  fallback={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="حساب کاربری"
                      className="relative hidden h-8 w-8 md:inline-flex"
                    >
                      <User className="h-4.5 w-4.5" />
                    </Button>
                  }
                >
                  <UserMenuDropdown
                    isAuthenticated={isAuthenticated}
                    userName={user?.name}
                    onLogout={handleLogout}
                    open={userMenuOpen}
                    onOpenChange={setUserMenuOpen}
                  />
                </Suspense>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="حساب کاربری"
                  className="relative hidden h-8 w-8 md:inline-flex"
                  onMouseEnter={() => {
                    setUserMenuLoaded(true);
                    void loadUserMenuDropdown();
                  }}
                  onFocus={() => {
                    setUserMenuLoaded(true);
                    void loadUserMenuDropdown();
                  }}
                  onClick={() => {
                    setUserMenuOpen(true);
                    setUserMenuLoaded(true);
                  }}
                >
                  <User className="h-4.5 w-4.5" />
                </Button>
              )}
            </div>
          </div>

          {/* Compact desktop navigation row */}
          <div className="hidden h-9 items-center gap-1 border-t border-border/60 lg:flex">
            <MegaMenu />
            <div className="mx-1 h-4 w-px bg-border" />
            {quickLinks.map(link => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.title}
                  to={link.url}
                  onMouseEnter={() => prefetchRoute(link.url)}
                  className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs text-foreground/75 transition-colors hover:bg-muted hover:text-primary"
                >
                  <Icon className={`h-4 w-4 ${link.color}`} />
                  <span>{link.title}</span>
                </Link>
              );
            })}
            <div className="mx-1 h-4 w-px bg-border" />
            <Link
              to="/category/mobile"
              onMouseEnter={() => prefetchRoute('/category/mobile')}
              className="whitespace-nowrap px-2 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              موبایل
            </Link>
            <Link
              to="/category/laptop"
              onMouseEnter={() => prefetchRoute('/category/laptop')}
              className="whitespace-nowrap px-2 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              لپ‌تاپ
            </Link>
            <Link
              to="/category/perfume"
              onMouseEnter={() => prefetchRoute('/category/perfume')}
              className="whitespace-nowrap px-2 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              عطر و ادکلن
            </Link>
            <Link
              to="/category/beauty?sub=skincare"
              onMouseEnter={() => prefetchRoute('/category/beauty')}
              className="whitespace-nowrap px-2 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              مراقبت پوست
            </Link>
            <Link
              to="/category/beauty"
              onMouseEnter={() => prefetchRoute('/category/beauty')}
              className="whitespace-nowrap px-2 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              آرایشی و بهداشتی
            </Link>
            <div className="flex-1" />
            <Link
              to="/"
              className="flex h-8 items-center gap-1 whitespace-nowrap px-2 text-xs font-semibold text-destructive hover:underline"
            >
              <Flame className="h-3.5 w-3.5" />
              تخفیف‌های امروز
            </Link>
          </div>
        </div>
      </div>

      <CompareFloatingBar />
      {cityDialogOpen && (
        <Suspense fallback={null}>
          <CitySelectorDialog open={cityDialogOpen} onOpenChange={setCityDialogOpen} />
        </Suspense>
      )}
    </div>
  );
};

export default Navbar;
