import React from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  LogOut,
  Settings,
  UserCircle,
  ListOrdered,
  Heart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface UserMenuDropdownProps {
  isAuthenticated: boolean;
  userName?: string;
  onLogout: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const UserMenuDropdown: React.FC<UserMenuDropdownProps> = ({
  isAuthenticated,
  userName,
  onLogout,
  open,
  onOpenChange,
}) => (
  <DropdownMenu dir="rtl" open={open} onOpenChange={onOpenChange}>
    <DropdownMenuTrigger asChild dir="rtl">
      <Button
        variant="ghost"
        size="icon"
        aria-label="حساب کاربری"
        className="relative hidden h-8 w-8 md:inline-flex"
      >
        <User className="h-4.5 w-4.5" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-40">
      {isAuthenticated ? (
        <>
          <div className="flex items-center justify-start gap-2 p-2">
            <UserCircle className="h-4 w-4" />
            <p className="font-medium text-sm">{userName}</p>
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
          <DropdownMenuItem onClick={onLogout} className="cursor-pointer">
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
);

export default UserMenuDropdown;
