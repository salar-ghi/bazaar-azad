import { Product } from '@/types/product';

export const electronicsCategories = [
  { id: 'all', name: 'همه محصولات', icon: '📱' },
  { id: 'mobile', name: 'موبایل', icon: '📲' },
  { id: 'laptop', name: 'لپ‌تاپ', icon: '💻' },
  { id: 'tablet', name: 'تبلت', icon: '📟' },
  { id: 'smartwatch', name: 'ساعت هوشمند', icon: '⌚' },
  { id: 'headphone', name: 'هدفون', icon: '🎧' },
  { id: 'camera', name: 'دوربین', icon: '📷' },
  { id: 'gaming', name: 'گیمینگ', icon: '🎮' },
  { id: 'accessories', name: 'لوازم جانبی', icon: '🔌' },
  { id: 'tv', name: 'تلویزیون', icon: '📺' },
  { id: 'audio', name: 'سیستم صوتی', icon: '🔊' },
];

export const mobileCategories = [
  { id: 'all', name: 'همه موبایل‌ها', icon: '📱' },
  { id: 'samsung', name: 'سامسونگ', icon: '🔷' },
  { id: 'apple', name: 'اپل', icon: '🍎' },
  { id: 'xiaomi', name: 'شیائومی', icon: '🟠' },
  { id: 'huawei', name: 'هواوی', icon: '🔴' },
  { id: 'oneplus', name: 'وان‌پلاس', icon: '➕' },
  { id: 'google', name: 'گوگل پیکسل', icon: '🔵' },
  { id: 'sony', name: 'سونی', icon: '⬛' },
  { id: 'oppo', name: 'اوپو', icon: '🟢' },
];

export const laptopCategories = [
  { id: 'all', name: 'همه لپ‌تاپ‌ها', icon: '💻' },
  { id: 'gaming', name: 'گیمینگ', icon: '🎮' },
  { id: 'ultrabook', name: 'الترابوک', icon: '✨' },
  { id: 'workstation', name: 'ورک‌استیشن', icon: '🖥️' },
  { id: 'business', name: 'تجاری', icon: '💼' },
  { id: 'student', name: 'دانشجویی', icon: '📚' },
  { id: 'macbook', name: 'مک‌بوک', icon: '🍎' },
  { id: 'chromebook', name: 'کروم‌بوک', icon: '🌐' },
];

export const electronicsProducts: Product[] = [];

export const getCategoryForElectronics = (categoryId: string) => {
  const allCategories = [...electronicsCategories, ...mobileCategories, ...laptopCategories];
  return allCategories.find(cat => cat.id === categoryId);
};
