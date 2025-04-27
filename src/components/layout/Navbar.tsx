
import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const Navbar = () => {
  return (
    <div className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto">
        <div className="flex flex-col py-4">
          <div className="flex justify-between items-center mb-4">
            {/* Logo and mobile menu */}
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-6 w-6" />
              </Button>
              <Link to="/" className="text-2xl font-bold text-primary">پارسی‌بازار</Link>
            </div>
            
            {/* Search bar */}
            <div className="hidden md:flex relative flex-1 mx-4 max-w-lg">
              <Input
                type="text"
                placeholder="جستجوی محصولات..."
                className="search-input pl-10"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            </div>
            
            {/* User actions */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-5 w-5 text-xs flex items-center justify-center bg-secondary text-white rounded-full">3</span>
              </Button>
            </div>
          </div>
          
          {/* Mobile search */}
          <div className="flex md:hidden relative mb-4">
            <Input
              type="text"
              placeholder="جستجوی محصولات..."
              className="search-input pl-10"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          </div>
          
          {/* Categories */}
          <nav className="hidden lg:flex justify-center items-center gap-6 pt-2">
            <Link to="/category/electronics" className="text-gray-700 hover:text-primary transition-colors">الکترونیک</Link>
            <Link to="/category/fashion" className="text-gray-700 hover:text-primary transition-colors">مد و پوشاک</Link>
            <Link to="/category/beauty" className="text-gray-700 hover:text-primary transition-colors">آرایشی و بهداشتی</Link>
            <Link to="/category/home" className="text-gray-700 hover:text-primary transition-colors">خانه و آشپزخانه</Link>
            <Link to="/category/sports" className="text-gray-700 hover:text-primary transition-colors">ورزشی</Link>
            <Link to="/category/toys" className="text-gray-700 hover:text-primary transition-colors">اسباب‌بازی</Link>
            <Link to="/category/books" className="text-gray-700 hover:text-primary transition-colors">کتاب و لوازم التحریر</Link>
            <Link to="/category/grocery" className="text-gray-700 hover:text-primary transition-colors">سوپرمارکت</Link>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
