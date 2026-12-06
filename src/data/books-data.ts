import { Product } from '@/types/product';

export const booksProducts: Product[] = [];

export const booksCategories = [
  { id: 'all', name: 'همه', icon: '📚' },
  { id: 'iranian-novel', name: 'رمان ایرانی', icon: '🇮🇷' },
  { id: 'foreign-novel', name: 'رمان خارجی', icon: '🌍' },
  { id: 'psychology', name: 'روانشناسی', icon: '🧠' },
  { id: 'philosophy', name: 'فلسفه', icon: '💭' },
  { id: 'children', name: 'کودک و نوجوان', icon: '👶' },
  { id: 'science', name: 'علمی', icon: '🔬' },
  { id: 'poetry', name: 'شعر', icon: '📝' },
  { id: 'business', name: 'کسب‌وکار', icon: '💼' },
  { id: 'stationery', name: 'لوازم التحریر', icon: '✏️' },
  { id: 'academic', name: 'دانشگاهی', icon: '🎓' },
  { id: 'art', name: 'هنر', icon: '🎨' },
  { id: 'cooking', name: 'آشپزی', icon: '👨‍🍳' },
];

export const getCategoryForBook = (bookId: number): string => {
  if (bookId >= 501 && bookId <= 505) return 'iranian-novel';
  if (bookId >= 506 && bookId <= 511) return 'foreign-novel';
  if (bookId >= 512 && bookId <= 516) return 'psychology';
  if (bookId >= 517 && bookId <= 519) return 'philosophy';
  if (bookId >= 520 && bookId <= 523) return 'children';
  if (bookId >= 524 && bookId <= 527) return 'science';
  if (bookId >= 528 && bookId <= 531) return 'poetry';
  if (bookId >= 532 && bookId <= 535) return 'business';
  if (bookId >= 536 && bookId <= 540) return 'stationery';
  if (bookId >= 541 && bookId <= 544) return 'academic';
  if (bookId >= 545 && bookId <= 547) return 'art';
  if (bookId >= 548 && bookId <= 550) return 'cooking';
  return 'all';
};
