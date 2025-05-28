import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, LogOut, Settings, UserCircle, ListOrdered, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { 
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerClose
} from "@/components/ui/drawer";
import { useIsMobile } from '@/hooks/use-mobile';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserStore } from '@/store/userStore';
import { useBasketStore } from '@/store/basketStore';

const Navbar = () => {
  const isMobile = useIsMobile();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { user, isAuthenticated, logout } = useUserStore();
  const getItemsCount = useBasketStore(state => state.getItemsCount);
  const basketItemCount = getItemsCount();

  const categories = [
    { title: "الکترونیک", url: "/category/electronics", hasSubmenu: true },
    { title: "مد و پوشاک", url: "/category/fashion", hasSubmenu: false },
    { title: "آرایشی و بهداشتی", url: "/category/beauty", hasSubmenu: false },
    { title: "خانه و آشپزخانه", url: "/category/home", hasSubmenu: false },
    { title: "ورزشی", url: "/category/sports", hasSubmenu: false },
    { title: "عطر و ادکلن", url: "/category/perfume", hasSubmenu: false },
    { title: "قهوه و کافی", url: "/category/coffee", hasSubmenu: false },
    { title: "اسباب‌بازی", url: "/category/toys", hasSubmenu: false },
    { title: "کتاب و لوازم التحریر", url: "/category/books", hasSubmenu: false },
    { title: "سوپرمارکت", url: "/category/grocery", hasSubmenu: false },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto">
        <div className="flex flex-col py-4">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-4">
              {isMobile && (
                <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                  <DrawerTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Menu className="h-6 w-6" />
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent className="h-[85vh] flex flex-col">
                    <div className="flex justify-between items-center p-4 border-b">
                      <Link to="/" className="text-xl font-bold text-primary" onClick={() => setIsDrawerOpen(false)}>
                        پارسی‌بازار
                      </Link>
                      <DrawerClose asChild>
                        <Button variant="ghost" size="icon">
                          <X className="h-5 w-5" />
                        </Button>
                      </DrawerClose>
                    </div>
                    <div className="flex flex-col gap-1 p-4 overflow-y-auto">
                      {categories.map((category) => (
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
              {!isMobile && (
                <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsDrawerOpen(true)}>
                  <Menu className="h-6 w-6" />
                </Button>
              )}
              <Link to="/" className="text-2xl font-bold text-primary">پارسی‌بازار</Link>
            </div>
            
            <div className="hidden md:flex relative flex-1 mx-4 max-w-lg">
              <Input
                type="text"
                placeholder="جستجوی محصولات..."
                className="search-input pl-10"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center justify-start gap-2 p-2">
                        <UserCircle className="h-4 w-4" />
                        <p className="font-medium text-sm">{user?.name}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/user/profile" className="cursor-pointer w-full flex items-center">
                          <Settings className="mr-2 h-4 w-4" />
                          <span>حساب کاربری</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/user/orders" className="cursor-pointer w-full flex items-center">
                          <ListOrdered className="mr-2 h-4 w-4" />
                          <span>سفارش‌های پیشین</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/user/favorites" className="cursor-pointer w-full flex items-center">
                          <Heart className="mr-2 h-4 w-4" />
                          <span>محصولات پسندیده</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                        <LogOut className="mr-2 h-4 w-4" />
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
              <Link to="/user/favorites">
                <Button variant="ghost" size="icon">
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/basket">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {basketItemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 text-xs flex items-center justify-center bg-secondary text-white rounded-full">
                      {basketItemCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="flex md:hidden relative mb-4">
            <Input
              type="text"
              placeholder="جستجوی محصولات..."
              className="search-input pl-10"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          </div>
          
          <nav className="hidden lg:flex justify-center items-center gap-6 pt-2">
            <NavigationMenu>
              <NavigationMenuList className="gap-6">
                {categories.map((category) => (
                  <NavigationMenuItem key={category.title}>
                    {category.hasSubmenu ? (
                      <>
                        <NavigationMenuTrigger>{category.title}</NavigationMenuTrigger>
                        <NavigationMenuContent>
                          <div className="grid gap-3 p-4 w-[400px]">
                            <Link to={category.url} className="block p-2 hover:bg-accent rounded-md">
                              همه محصولات {category.title}
                            </Link>
                            <Link to="/category/mobile" className="block p-2 hover:bg-accent rounded-md">
                              موبایل و تبلت
                            </Link>
                            <Link to="/category/laptop" className="block p-2 hover:bg-accent rounded-md">
                              لپ تاپ و کامپیوتر
                            </Link>
                          </div>
                        </NavigationMenuContent>
                      </>
                    ) : (
                      <Link to={category.url} className="text-gray-700 hover:text-primary transition-colors">
                        {category.title}
                      </Link>
                    )}
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
