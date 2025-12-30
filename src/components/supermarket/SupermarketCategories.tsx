
import React from 'react';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

interface CategoryItem {
  id: string;
  name: string;
  icon: string;
  navigateTo?: string; // Optional navigate path for special categories
}

interface SupermarketCategoriesProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
}

const categories: CategoryItem[] = [
  {
    id: 'all',
    name: 'همه',
    icon: '🛒'
  },
  {
    id: 'dairy',
    name: 'لبنیات',
    icon: '🥛'
  },
  {
    id: 'protein',
    name: 'پروتئینی',
    icon: '🥩'
  },
  {
    id: 'vegetables',
    name: 'میوه و\nسبزیجات',
    icon: '🍎'
  },
  {
    id: 'nuts',
    name: 'آجیل و خشکبار',
    icon: '🥜'
  },
  {
    id: 'drinks',
    name: 'نوشیدنی',
    icon: '🥤'
  },
  {
    id: 'snacks',
    name: 'تنقلات',
    icon: '🍫'
  },
  {
    id: 'condiments',
    name: 'سس و چاشنی',
    icon: '🧂'
  },
  {
    id: 'bakery',
    name: 'نان و شیرینی',
    icon: '🍞'
  },
  {
    id: 'breakfast',
    name: 'صبحانه',
    icon: '☕'
  },
  {
    id: 'canned',
    name: 'کنسرو',
    icon: '🥫'
  },
  {
    id: 'frozen',
    name: 'منجمدات',
    icon: '❄️'
  },
  {
    id: 'hygiene',
    name: 'بهداشتی',
    icon: '🧴'
  }
];

const SupermarketCategories: React.FC<SupermarketCategoriesProps> = ({ 
  activeCategory, 
  setActiveCategory 
}) => {
  const navigate = useNavigate();

  const handleCategoryClick = (category: CategoryItem) => {
    console.log("Category clicked:", category.name);
    
    // If the category has a specific navigation path, navigate to it
    if (category.navigateTo) {
      console.log("Navigating to:", category.navigateTo);
      navigate(category.navigateTo);
    } else {
      // Otherwise just set the active category for filtering
      setActiveCategory(category.id);
    }
  };

  return (
    <div className="py-4">
      <h2 className="text-xl font-bold mb-6 text-right">دسته‌بندی محصولات</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-4">
        {categories.map((category) => (
          <Card
            key={category.id}
            className={`flex flex-col items-center justify-center p-4 cursor-pointer transition-all hover:shadow-md ${
              activeCategory === category.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => handleCategoryClick(category)}
          >
            <div className="text-3xl mb-2">{category.icon}</div>
            <span className="text-sm font-medium text-gray-700">{category.name}</span>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SupermarketCategories;
