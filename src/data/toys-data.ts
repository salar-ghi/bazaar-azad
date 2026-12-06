import { Product } from '@/types/product';

export const toysCategories = [
  { id: 'all', name: 'همه', icon: '🎮' },
  { id: 'educational', name: 'آموزشی', icon: '🧩' },
  { id: 'dolls', name: 'عروسک', icon: '🪆' },
  { id: 'cars', name: 'ماشین', icon: '🚗' },
  { id: 'lego', name: 'لگو', icon: '🧱' },
  { id: 'puzzles', name: 'پازل', icon: '🧩' },
  { id: 'outdoor', name: 'فضای باز', icon: '⚽' },
  { id: 'board-games', name: 'بازی رومیزی', icon: '🎲' },
  { id: 'electronic', name: 'الکترونیکی', icon: '🎮' },
  { id: 'plush', name: 'عروسک پولیشی', icon: '🧸' },
  { id: 'arts', name: 'هنری', icon: '🎨' },
  { id: 'musical', name: 'موسیقی', icon: '🎸' },
  { id: 'baby', name: 'نوزاد', icon: '👶' },
];

export const toysProducts: Product[] = [];

export const getCategoryForToy = (categoryId: string) => {
  return toysCategories.find(cat => cat.id === categoryId);
};
