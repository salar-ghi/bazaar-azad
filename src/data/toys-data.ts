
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

export const toysProducts: Product[] = [
  // Educational Toys
  {
    id: 5001,
    name: 'مکعب‌های هوش رنگی',
    price: 185000,
    originalPrice: 220000,
    discount: 16,
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400',
    rating: 4.8,
    reviewCount: 234,
    category: 'educational',
    badge: 'پرفروش',
    description: 'مکعب‌های آموزشی برای تقویت هوش و خلاقیت کودکان'
  },
  {
    id: 5002,
    name: 'بازی حروف الفبا مغناطیسی',
    price: 145000,
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400',
    rating: 4.6,
    reviewCount: 156,
    category: 'educational',
    description: 'آموزش الفبای فارسی به صورت بازی'
  },
  {
    id: 5003,
    name: 'کیت علمی آزمایشگاهی',
    price: 320000,
    originalPrice: 380000,
    discount: 16,
    image: 'https://images.unsplash.com/photo-1567177662154-dfeb4c93b6ae?w=400',
    rating: 4.9,
    reviewCount: 89,
    category: 'educational',
    badge: 'جدید',
    description: 'کیت کامل آزمایش‌های علمی برای کودکان'
  },
  {
    id: 5004,
    name: 'ربات آموزشی قابل برنامه‌ریزی',
    price: 890000,
    originalPrice: 1100000,
    discount: 19,
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400',
    rating: 4.7,
    reviewCount: 67,
    category: 'educational',
    badge: 'ویژه',
    description: 'ربات هوشمند برای آموزش برنامه‌نویسی به کودکان'
  },

  // Dolls
  {
    id: 5005,
    name: 'عروسک باربی با لوازم',
    price: 450000,
    originalPrice: 520000,
    discount: 13,
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400',
    rating: 4.5,
    reviewCount: 312,
    category: 'dolls',
    badge: 'پرفروش',
    description: 'عروسک باربی همراه با لوازم جانبی کامل'
  },
  {
    id: 5006,
    name: 'عروسک نوزاد سخنگو',
    price: 380000,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
    rating: 4.4,
    reviewCount: 198,
    category: 'dolls',
    description: 'عروسک نوزاد با قابلیت صحبت کردن'
  },
  {
    id: 5007,
    name: 'خانه عروسکی چوبی',
    price: 1250000,
    originalPrice: 1500000,
    discount: 17,
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400',
    rating: 4.8,
    reviewCount: 145,
    category: 'dolls',
    badge: 'لوکس',
    description: 'خانه عروسکی تمام چوب با جزئیات کامل'
  },

  // Cars
  {
    id: 5008,
    name: 'ماشین کنترلی آفرود',
    price: 680000,
    originalPrice: 780000,
    discount: 13,
    image: 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=400',
    rating: 4.7,
    reviewCount: 267,
    category: 'cars',
    badge: 'پرفروش',
    description: 'ماشین کنترلی با قابلیت حرکت در زمین‌های ناهموار'
  },
  {
    id: 5009,
    name: 'ست ماشین‌های فلزی ۱۲ عددی',
    price: 290000,
    image: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=400',
    rating: 4.5,
    reviewCount: 189,
    category: 'cars',
    description: 'مجموعه ۱۲ عددی ماشین‌های فلزی'
  },
  {
    id: 5010,
    name: 'ماشین تبدیل‌شونده ربات',
    price: 420000,
    originalPrice: 500000,
    discount: 16,
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400',
    rating: 4.6,
    reviewCount: 234,
    category: 'cars',
    badge: 'جدید',
    description: 'ماشین با قابلیت تبدیل به ربات'
  },
  {
    id: 5011,
    name: 'پیست مسابقه با ماشین',
    price: 780000,
    image: 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=400',
    rating: 4.8,
    reviewCount: 156,
    category: 'cars',
    description: 'پیست مسابقه همراه با دو ماشین'
  },

  // Lego
  {
    id: 5012,
    name: 'لگو شهر آتش‌نشانی',
    price: 890000,
    originalPrice: 1050000,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400',
    rating: 4.9,
    reviewCount: 345,
    category: 'lego',
    badge: 'پرفروش',
    description: 'لگو ایستگاه آتش‌نشانی با ۵۰۰ قطعه'
  },
  {
    id: 5013,
    name: 'لگو قلعه شوالیه‌ها',
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400',
    rating: 4.8,
    reviewCount: 178,
    category: 'lego',
    badge: 'ویژه',
    description: 'لگو قلعه با ۸۰۰ قطعه و فیگورها'
  },
  {
    id: 5014,
    name: 'لگو سفینه فضایی',
    price: 1200000,
    originalPrice: 1400000,
    discount: 14,
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400',
    rating: 4.7,
    reviewCount: 234,
    category: 'lego',
    description: 'لگو سفینه فضایی با جزئیات دقیق'
  },
  {
    id: 5015,
    name: 'لگو کلاسیک ۱۰۰۰ قطعه',
    price: 650000,
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400',
    rating: 4.9,
    reviewCount: 567,
    category: 'lego',
    badge: 'پرفروش',
    description: 'جعبه لگو کلاسیک با تنوع رنگ'
  },

  // Puzzles
  {
    id: 5016,
    name: 'پازل ۱۰۰۰ تکه منظره',
    price: 180000,
    image: 'https://images.unsplash.com/photo-1494059980473-813e73ee784b?w=400',
    rating: 4.6,
    reviewCount: 234,
    category: 'puzzles',
    description: 'پازل با تصویر منظره طبیعی'
  },
  {
    id: 5017,
    name: 'پازل چوبی کودک',
    price: 95000,
    originalPrice: 120000,
    discount: 21,
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400',
    rating: 4.7,
    reviewCount: 189,
    category: 'puzzles',
    badge: 'تخفیف ویژه',
    description: 'پازل چوبی مناسب کودکان ۳ تا ۶ سال'
  },
  {
    id: 5018,
    name: 'پازل سه‌بعدی برج ایفل',
    price: 320000,
    image: 'https://images.unsplash.com/photo-1494059980473-813e73ee784b?w=400',
    rating: 4.8,
    reviewCount: 145,
    category: 'puzzles',
    badge: 'جدید',
    description: 'پازل سه‌بعدی ماکت برج ایفل'
  },

  // Outdoor
  {
    id: 5019,
    name: 'توپ فوتبال حرفه‌ای',
    price: 350000,
    originalPrice: 420000,
    discount: 17,
    image: 'https://images.unsplash.com/photo-1614632537190-23e4146777db?w=400',
    rating: 4.8,
    reviewCount: 456,
    category: 'outdoor',
    badge: 'پرفروش',
    description: 'توپ فوتبال با کیفیت مسابقه‌ای'
  },
  {
    id: 5020,
    name: 'ست بدمینتون ۴ نفره',
    price: 280000,
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400',
    rating: 4.5,
    reviewCount: 178,
    category: 'outdoor',
    description: 'ست کامل بدمینتون با کیف'
  },
  {
    id: 5021,
    name: 'اسکوتر کودک',
    price: 890000,
    originalPrice: 1100000,
    discount: 19,
    image: 'https://images.unsplash.com/photo-1570466299888-4a5c8f47de62?w=400',
    rating: 4.7,
    reviewCount: 234,
    category: 'outdoor',
    badge: 'ویژه',
    description: 'اسکوتر با چرخ‌های LED'
  },
  {
    id: 5022,
    name: 'تاب و سرسره پارکی',
    price: 2500000,
    image: 'https://images.unsplash.com/photo-1575783970733-1aaedde1db74?w=400',
    rating: 4.9,
    reviewCount: 89,
    category: 'outdoor',
    badge: 'لوکس',
    description: 'مجموعه بازی پارکی برای حیاط'
  },

  // Board Games
  {
    id: 5023,
    name: 'بازی مونوپولی',
    price: 420000,
    originalPrice: 480000,
    discount: 13,
    image: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=400',
    rating: 4.8,
    reviewCount: 567,
    category: 'board-games',
    badge: 'پرفروش',
    description: 'بازی مونوپولی نسخه فارسی'
  },
  {
    id: 5024,
    name: 'بازی اسکرابل فارسی',
    price: 290000,
    image: 'https://images.unsplash.com/photo-1611891487122-207579d67d98?w=400',
    rating: 4.6,
    reviewCount: 234,
    category: 'board-games',
    description: 'بازی کلمات فارسی'
  },
  {
    id: 5025,
    name: 'شطرنج چوبی لوکس',
    price: 580000,
    image: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=400',
    rating: 4.9,
    reviewCount: 345,
    category: 'board-games',
    badge: 'لوکس',
    description: 'شطرنج تمام چوب با جعبه'
  },
  {
    id: 5026,
    name: 'بازی جنگا',
    price: 180000,
    originalPrice: 220000,
    discount: 18,
    image: 'https://images.unsplash.com/photo-1611891487122-207579d67d98?w=400',
    rating: 4.7,
    reviewCount: 456,
    category: 'board-games',
    description: 'بازی چوبی جنگا ۵۴ قطعه'
  },

  // Electronic
  {
    id: 5027,
    name: 'کنسول بازی دستی',
    price: 1800000,
    originalPrice: 2100000,
    discount: 14,
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400',
    rating: 4.8,
    reviewCount: 678,
    category: 'electronic',
    badge: 'پرفروش',
    description: 'کنسول دستی با ۱۰۰۰ بازی'
  },
  {
    id: 5028,
    name: 'تبلت آموزشی کودک',
    price: 980000,
    image: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=400',
    rating: 4.5,
    reviewCount: 234,
    category: 'electronic',
    badge: 'جدید',
    description: 'تبلت با بازی‌های آموزشی'
  },
  {
    id: 5029,
    name: 'هلیکوپتر کنترلی',
    price: 750000,
    originalPrice: 900000,
    discount: 17,
    image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400',
    rating: 4.6,
    reviewCount: 189,
    category: 'electronic',
    description: 'هلیکوپتر با دوربین'
  },
  {
    id: 5030,
    name: 'درام الکترونیکی کودک',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=400',
    rating: 4.7,
    reviewCount: 145,
    category: 'electronic',
    description: 'درام با ۸ پد و افکت صدا'
  },

  // Plush
  {
    id: 5031,
    name: 'خرس پولیشی بزرگ ۱۲۰ سانتی',
    price: 890000,
    originalPrice: 1050000,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    rating: 4.9,
    reviewCount: 567,
    category: 'plush',
    badge: 'پرفروش',
    description: 'خرس پولیشی غول‌پیکر'
  },
  {
    id: 5032,
    name: 'ست حیوانات جنگل',
    price: 320000,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
    rating: 4.6,
    reviewCount: 234,
    category: 'plush',
    description: 'مجموعه ۵ عددی حیوانات'
  },
  {
    id: 5033,
    name: 'یونیکورن پولیشی موزیکال',
    price: 280000,
    originalPrice: 350000,
    discount: 20,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    rating: 4.8,
    reviewCount: 345,
    category: 'plush',
    badge: 'ویژه',
    description: 'یونیکورن با موسیقی و چراغ'
  },

  // Arts
  {
    id: 5034,
    name: 'کیت نقاشی ۱۲۰ تکه',
    price: 380000,
    originalPrice: 450000,
    discount: 16,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400',
    rating: 4.7,
    reviewCount: 456,
    category: 'arts',
    badge: 'پرفروش',
    description: 'کیت کامل نقاشی با چمدان'
  },
  {
    id: 5035,
    name: 'خمیر بازی ۲۴ رنگ',
    price: 145000,
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400',
    rating: 4.5,
    reviewCount: 678,
    category: 'arts',
    description: 'خمیر بازی غیرسمی'
  },
  {
    id: 5036,
    name: 'سیسمونی ساخت جواهرات',
    price: 220000,
    originalPrice: 280000,
    discount: 21,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400',
    rating: 4.6,
    reviewCount: 234,
    category: 'arts',
    badge: 'جدید',
    description: 'کیت ساخت دستبند و گردنبند'
  },

  // Musical
  {
    id: 5037,
    name: 'گیتار کودک',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400',
    rating: 4.7,
    reviewCount: 234,
    category: 'musical',
    badge: 'پرفروش',
    description: 'گیتار آکوستیک سایز کودک'
  },
  {
    id: 5038,
    name: 'پیانو آموزشی ۶۱ کلید',
    price: 980000,
    originalPrice: 1150000,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=400',
    rating: 4.8,
    reviewCount: 178,
    category: 'musical',
    badge: 'ویژه',
    description: 'پیانو با میکروفون و پایه'
  },
  {
    id: 5039,
    name: 'ست سازهای کوبه‌ای',
    price: 320000,
    image: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=400',
    rating: 4.6,
    reviewCount: 145,
    category: 'musical',
    description: 'مجموعه دایره‌زنگی و ماراکاس'
  },

  // Baby
  {
    id: 5040,
    name: 'تشک بازی نوزاد',
    price: 680000,
    originalPrice: 800000,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
    rating: 4.9,
    reviewCount: 345,
    category: 'baby',
    badge: 'پرفروش',
    description: 'تشک بازی با آویز موزیکال'
  },
  {
    id: 5041,
    name: 'جغجغه موزیکال',
    price: 85000,
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400',
    rating: 4.7,
    reviewCount: 567,
    category: 'baby',
    description: 'جغجغه با صدای ملایم'
  },
  {
    id: 5042,
    name: 'روروک کودک',
    price: 1450000,
    originalPrice: 1700000,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
    rating: 4.8,
    reviewCount: 234,
    category: 'baby',
    badge: 'ویژه',
    description: 'روروک با موسیقی و چراغ'
  },
  {
    id: 5043,
    name: 'کتاب پارچه‌ای نوزاد',
    price: 120000,
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400',
    rating: 4.6,
    reviewCount: 189,
    category: 'baby',
    description: 'کتاب نرم با تصاویر رنگی'
  },
];

export const getCategoryForToy = (categoryId: string) => {
  return toysCategories.find(cat => cat.id === categoryId);
};
