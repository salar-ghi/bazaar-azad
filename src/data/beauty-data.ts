import { Product } from '@/types/product';

export const beautyCatalog: Product[] = [];

export const beautyBrands = [
  { name: 'Chanel', logo: '🌸', count: 24, color: 'from-rose-400 to-pink-500' },
  { name: 'Dior', logo: '💎', count: 18, color: 'from-purple-400 to-fuchsia-500' },
  { name: 'MAC', logo: '✨', count: 32, color: 'from-amber-400 to-orange-500' },
  { name: 'Estée Lauder', logo: '🌺', count: 21, color: 'from-pink-400 to-rose-500' },
  { name: 'L\'Oréal', logo: '💄', count: 45, color: 'from-red-400 to-pink-500' },
  { name: 'Maybelline', logo: '👁️', count: 38, color: 'from-fuchsia-400 to-purple-500' },
  { name: 'CeraVe', logo: '💧', count: 14, color: 'from-blue-400 to-cyan-500' },
  { name: 'Bioderma', logo: '🌿', count: 19, color: 'from-emerald-400 to-teal-500' },
];

export const beautySubCategories = [
  { name: 'مراقبت پوست', icon: '🧴', slug: 'skincare', color: 'from-rose-100 to-pink-100', textColor: 'text-rose-700' },
  { name: 'آرایش چشم', icon: '👁️', slug: 'eye-makeup', color: 'from-purple-100 to-fuchsia-100', textColor: 'text-purple-700' },
  { name: 'رژ لب', icon: '💄', slug: 'lipstick', color: 'from-red-100 to-pink-100', textColor: 'text-red-700' },
  { name: 'عطر و ادکلن', icon: '🌸', slug: 'perfume', color: 'from-amber-100 to-orange-100', textColor: 'text-amber-700' },
  { name: 'مراقبت مو', icon: '💇‍♀️', slug: 'haircare', color: 'from-blue-100 to-cyan-100', textColor: 'text-blue-700' },
  { name: 'بدن و حمام', icon: '🛁', slug: 'bodycare', color: 'from-emerald-100 to-teal-100', textColor: 'text-emerald-700' },
  { name: 'ضد آفتاب', icon: '☀️', slug: 'sunscreen', color: 'from-yellow-100 to-amber-100', textColor: 'text-yellow-700' },
  { name: 'ست و گیفت', icon: '🎁', slug: 'gift-sets', color: 'from-fuchsia-100 to-purple-100', textColor: 'text-fuchsia-700' },
];

const SKINCARE_KEYWORDS = [
  'سرم',
  'کرم',
  'ماسک',
  'ضد آفتاب',
  'آبرسان',
  'مرطوب',
  'تونر',
  'پاک کن',
];

export const isSkincareProduct = (product: Product): boolean =>
  SKINCARE_KEYWORDS.some((keyword) => product.name.includes(keyword));
