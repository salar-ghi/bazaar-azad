
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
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

const Navbar = () => {
  const isMobile = useIsMobile();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const categories = [
    { title: "الکترونیک", url: "/category/electronics", hasSubmenu: true },
    { title: "مد و پوشاک", url: "/category/fashion", hasSubmenu: false },
    { title: "آرایشی و بهداشتی", url: "/category/beauty", hasSubmenu: false },
    { title: "خانه و آشپزخانه", url: "/category/home", hasSubmenu: false },
    { title: "ورزشی", url: "/category/sports", hasSubmenu: false },
    { title: "اسباب‌بازی", url: "/category/toys", hasSubmenu: false },
    { title: "کتاب و لوازم التحریر", url: "/category/books", hasSubmenu: false },
    { title: "سوپرمارکت", url: "/category/grocery", hasSubmenu: false },
  ];

  return (
    <div className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto">
        <div className="flex flex-col py-4">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-4">
              {isMobile ? (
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
              ) : (
                <Button variant="ghost" size="icon" className="lg:hidden">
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
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
              <Link to="/basket">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 h-5 w-5 text-xs flex items-center justify-center bg-secondary text-white rounded-full">3</span>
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
