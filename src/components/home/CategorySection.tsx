
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Monitor, Shirt, Home, Smartphone, Gift } from 'lucide-react';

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
    link: '/category/electronics' 
  },
  { 
    id: 'fashion', 
    name: 'مد و پوشاک', 
    icon: <Shirt className="h-6 w-6" />, 
    color: 'bg-purple-100 text-purple-600',
    link: '/category/fashion' 
  },
  { 
    id: 'home', 
    name: 'خانه و آشپزخانه', 
    icon: <Home className="h-6 w-6" />, 
    color: 'bg-green-100 text-green-600',
    link: '/category/home' 
  },
  { 
    id: 'mobile', 
    name: 'موبایل و تبلت', 
    icon: <Smartphone className="h-6 w-6" />, 
    color: 'bg-orange-100 text-orange-600',
    link: '/category/mobile' 
  },
  { 
    id: 'gifts', 
    name: 'هدایا و کادو', 
    icon: <Gift className="h-6 w-6" />, 
    color: 'bg-pink-100 text-pink-600',
    link: '/category/gifts' 
  },
  { 
    id: 'all', 
    name: 'همه دسته‌بندی‌ها', 
    icon: <ShoppingBag className="h-6 w-6" />, 
    color: 'bg-gray-100 text-gray-600',
    link: '/categories' 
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

const CategorySection: React.FC<CategorySectionProps> = ({ items }) => {
  // If the API provided categories, render image-based cards.
  // Otherwise fall back to the static icon-based list.
  const hasApi = items && items.length > 0;

  return (
    <section className="py-8">
      <div className="container mx-auto">
        <h2 className="text-xl md:text-2xl font-bold mb-6 text-right">دسته‌بندی‌های محبوب</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {hasApi
            ? items!.map((category) => (
                <Link
                  to={category.link}
                  key={category.id}
                  className="category-card hover:scale-105 transition-transform"
                >
                  <div className="w-16 h-16 rounded-full mb-3 overflow-hidden bg-muted flex items-center justify-center">
                    <img
                      src={category.imageUrl || '/placeholder.svg'}
                      alt={category.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="text-sm font-medium text-gray-800">{category.name}</h3>
                </Link>
              ))
            : categories.map((category) => (
                <Link
                  to={category.link}
                  key={category.id}
                  className="category-card hover:scale-105 transition-transform"
                >
                  <div className={`p-3 rounded-full mb-3 ${category.color}`}>
                    {category.icon}
                  </div>
                  <h3 className="text-sm font-medium text-gray-800">{category.name}</h3>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
