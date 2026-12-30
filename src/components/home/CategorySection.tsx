
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Monitor,
  Smartphone,
  Gift,
  SprayCan,
  Palette,
  Droplets,
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  link: string;
}

const categories: Category[] = [
  {
    id: 'electronics',
    name: 'الکترونیک',
    icon: <Monitor className="h-6 w-6" />,
    color: 'bg-blue-100 text-blue-600',
    link: '/category/electronics',
  },
  {
    id: 'mobile',
    name: 'موبایل و تبلت',
    icon: <Smartphone className="h-6 w-6" />,
    color: 'bg-orange-100 text-orange-600',
    link: '/category/mobile',
  },
  {
    id: 'perfume',
    name: 'عطر و ادکلن',
    icon: <SprayCan className="h-6 w-6" />,
    color: 'bg-amber-100 text-amber-600',
    link: '/category/perfume',
  },
  {
    id: 'cosmetics',
    name: 'آرایشی و بهداشتی',
    icon: <Palette className="h-6 w-6" />,
    color: 'bg-rose-100 text-rose-600',
    link: '/category/beauty',
  },
  {
    id: 'skincare',
    name: 'مراقبت پوست',
    icon: <Droplets className="h-6 w-6" />,
    color: 'bg-teal-100 text-teal-600',
    link: '/category/beauty?sub=skincare',
  },
  // {
  //   id: 'gifts',
  //   name: 'هدایا و کادو',
  //   icon: <Gift className="h-6 w-6" />,
  //   color: 'bg-pink-100 text-pink-600',
  //   link: '/category/gifts',
  // },
  {
    id: 'all',
    name: 'همه دسته‌بندی‌ها',
    icon: <ShoppingBag className="h-6 w-6" />,
    color: 'bg-gray-100 text-gray-600',
    link: '/category/all',
  },
];

interface ApiCategoryItem {
  id: string | number;
  name: string;
  link: string;
  imageUrl?: string;
  color?: string;
}

interface CategorySectionProps {
  items?: ApiCategoryItem[];
}

// Desktop columns per item count (kept as literal class strings so Tailwind picks them up).
const DESKTOP_COLS: Record<number, string> = {
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-5',
  6: 'md:grid-cols-6',
  7: 'md:grid-cols-7',
  8: 'md:grid-cols-8',
};

const CategorySection: React.FC<CategorySectionProps> = ({ items }) => {
  // If the API provided categories, render image-based cards.
  // Otherwise fall back to the static icon-based list.
  const hasApi = items && items.length > 0;
  const count = hasApi ? items!.length : categories.length;
  const desktopCols = DESKTOP_COLS[count] ?? 'md:grid-cols-6';

  return (
    <section className="py-6">
      <div className="container mx-auto">
        <h2 className="text-lg md:text-xl font-extrabold mb-5 text-right bg-gradient-to-l from-gray-900 to-gray-600 bg-clip-text text-transparent">
          دسته‌بندی‌های محبوب
        </h2>
        <div className={`grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-4 ${desktopCols}`}>
          {hasApi
            ? items!.map((category) => (
                <Link
                  to={category.link}
                  key={category.id}
                  className="group category-card flex flex-col items-center text-center p-3 rounded-2xl bg-white/70 backdrop-blur-sm ring-1 ring-white/60 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300"
                >
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full mb-2 overflow-hidden bg-gradient-to-br from-muted to-muted/60 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ring-2 ring-white shadow-sm">
                    <img
                      src={category.imageUrl || '/placeholder.svg'}
                      alt={category.name}
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <h3 className="text-[11px] md:text-xs font-bold text-gray-800 group-hover:text-primary transition-colors line-clamp-2">
                    {category.name}
                  </h3>
                </Link>
              ))
            : categories.map((category) => (
                <Link
                  to={category.link}
                  key={category.id}
                  className="group category-card flex flex-col items-center text-center p-3 rounded-2xl bg-white/70 backdrop-blur-sm ring-1 ring-white/60 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300"
                >
                  <div className={`p-2.5 rounded-full mb-2 group-hover:scale-110 transition-transform duration-300 shadow-sm ${category.color}`}>
                    {React.cloneElement(category.icon as React.ReactElement, { className: "h-5 w-5 md:h-6 md:w-6" })}
                  </div>
                  <h3 className="text-[11px] md:text-xs font-bold text-gray-800 group-hover:text-primary transition-colors line-clamp-2">
                    {category.name}
                  </h3>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
