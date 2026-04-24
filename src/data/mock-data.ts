import { Product } from '@/types/product';
import { groceryProducts } from './supermarket-data';
import { coffeeProducts } from './coffee-data';
import { beautyCatalog } from './beauty-data';
import { sportsProducts } from './sports-data';

export { groceryProducts };

export const featuredProducts: Product[] = [
  {
    id: 1,
    name: "هدفون بی‌سیم سامسونگ مدل Galaxy Buds Pro",
    price: 3200000,
    discountPrice: 2590000,
    discountPercentage: 19,
    image: "https://images.unsplash.com/photo-1606741965740-8868b64f858c?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.5,
    category: "electronics",
    isFavorite: false,
    isNew: true,
    brand: "Samsung",
    specs: {
      "نوع": "هدفون بی‌سیم",
      "اتصال": "بلوتوث 5.0",
      "عمر باتری": "تا 8 ساعت",
      "حذف نویز": "ANC فعال"
    }
  },
  {
    id: 2,
    name: "ساعت هوشمند اپل واچ سری 7 مدل 45mm",
    price: 15800000,
    discountPrice: 14200000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=1472&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.8,
    category: "electronics",
    isFavorite: true,
    isNew: false,
    brand: "Apple",
    specs: {
      "صفحه نمایش": "1.9 اینچ Retina",
      "مقاومت آب": "WR50",
      "سنسورها": "اکسیژن خون، ECG",
      "سیستم عامل": "watchOS 8"
    }
  },
  {
    id: 3,
    name: "گوشی موبایل آیفون 14 پرو مکس - ظرفیت 256 گیگابایت",
    price: 54900000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1696446700089-8a39272f6a02?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.9,
    category: "electronics",
    isFavorite: false,
    isNew: true,
    brand: "Apple",
    specs: {
      "پردازنده": "A16 Bionic",
      "حافظه داخلی": "256 گیگابایت",
      "دوربین": "48 مگاپیکسل",
      "صفحه نمایش": "6.7 اینچ Super Retina XDR"
    }
  },
  {
    id: 4,
    name: "لپ‌تاپ مک‌بوک ایر M2 - 8GB RAM - 256 GB SSD",
    price: 48500000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=1640&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "electronics",
    isFavorite: false,
    isNew: false,
    brand: "Apple",
    specs: {
      "پردازنده": "Apple M2",
      "حافظه رم": "8 گیگابایت",
      "حافظه داخلی": "256 گیگابایت SSD",
      "صفحه نمایش": "13.6 اینچ Retina"
    }
  },
  {
    id: 5,
    name: "اسپیکر هوشمند آمازون Echo Dot 5th Generation",
    price: 2500000,
    discountPrice: 2100000,
    discountPercentage: 16,
    image: "https://images.unsplash.com/photo-1543512214-3c8a1c3792fa?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.3,
    category: "electronics",
    isFavorite: false,
    isNew: false,
    brand: "Amazon",
    specs: {
      "دستیار صوتی": "Alexa",
      "اتصالات": "Wi-Fi، بلوتوث",
      "اسپیکر": "1.73 اینچ"
    }
  },
  {
    id: 6,
    name: "دوربین دیجیتال کانن مدل EOS R6",
    price: 85000000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1638&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.9,
    category: "electronics",
    isFavorite: true,
    isNew: false,
    brand: "Canon",
    specs: {
      "سنسور": "فول فریم CMOS 20.1 مگاپیکسل",
      "پردازنده": "DIGIC X",
      "ISO": "100-102400",
      "فیلمبرداری": "4K 60fps"
    }
  },
];

export const discountedProducts: Product[] = [
  {
    id: 7,
    name: "کت زنانه چرمی مدل کلاسیک - سایز L",
    price: 3800000,
    discountPrice: 2280000,
    discountPercentage: 40,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1436&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.2,
    category: "fashion",
    isFavorite: false,
    isNew: false,
    brand: "Zara",
  },
  {
    id: 8,
    name: "کفش ورزشی آدیداس مدل Ultraboost 21",
    price: 4200000,
    discountPrice: 3360000,
    discountPercentage: 20,
    image: "https://images.unsplash.com/photo-1605034313761-73ea4a0cfbf3?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "fashion",
    isFavorite: true,
    isNew: false,
    brand: "Adidas",
  },
  {
    id: 9,
    name: "پیراهن مردانه نخی مدل هاوایی - سایز XL",
    price: 950000,
    discountPrice: 665000,
    discountPercentage: 30,
    image: "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.1,
    category: "fashion",
    isFavorite: false,
    isNew: false,
  },
  {
    id: 10,
    name: "کیف دستی چرم زنانه مدل الگانت",
    price: 7500000,
    discountPrice: 6000000,
    discountPercentage: 20,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1335&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.6,
    category: "fashion",
    isFavorite: true,
    isNew: false,
    brand: "Gucci",
  },
  {
    id: 11,
    name: "عینک آفتابی رِی‌بن مدل ویفارر",
    price: 2800000,
    discountPrice: 1960000,
    discountPercentage: 30,
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.4,
    category: "fashion",
    isFavorite: false,
    isNew: false,
    brand: "Ray-Ban",
  },
  {
    id: 12,
    name: "ساعت مچی مردانه سیکو مدل کلاسیک",
    price: 3500000,
    discountPrice: 2450000,
    discountPercentage: 30,
    image: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.3,
    category: "fashion",
    isFavorite: false,
    isNew: true,
    brand: "Seiko",
  },
];

export const homeProducts: Product[] = [
  {
    id: 13,
    name: "قابلمه چدن سایز بزرگ - 5 لیتری",
    price: 2500000,
    discountPrice: 1875000,
    discountPercentage: 25,
    image: "https://images.unsplash.com/photo-1584990451792-a629eb4de20f?q=80&w=1440&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.8,
    category: "home",
    isFavorite: true,
    isNew: false,
  },
  {
    id: 14,
    name: "مبل راحتی سه نفره طرح مدرن",
    price: 18500000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "home",
    isFavorite: false,
    isNew: true,
  },
  {
    id: 15,
    name: "چراغ مطالعه ال‌ای‌دی مدل کلاسیک",
    price: 1200000,
    discountPrice: 960000,
    discountPercentage: 20,
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.2,
    category: "home",
    isFavorite: false,
    isNew: false,
  },
  {
    id: 16,
    name: "سرویس قاشق و چنگال 24 پارچه",
    price: 3200000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.5,
    category: "home",
    isFavorite: true,
    isNew: false,
  },
  {
    id: 17,
    name: "ماشین ظرفشویی بوش مدل SMS46MI01",
    price: 42000000,
    discountPrice: 38000000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1584992236310-6ded3f2ef2e2?q=80&w=1674&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.9,
    category: "home",
    isFavorite: false,
    isNew: true,
    brand: "Bosch",
  },
  {
    id: 18,
    name: "ست حوله 6 تکه نخی مدل لاکچری",
    price: 1500000,
    discountPrice: 1275000,
    discountPercentage: 15,
    image: "https://images.unsplash.com/photo-1583623025817-d180a2221d0a?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.3,
    category: "home",
    isFavorite: false,
    isNew: false,
  },
];

export const beautyProducts: Product[] = [
  {
    id: 19,
    name: "سرم صورت هیالورونیک اسید مدل Anti-Age",
    price: 950000,
    discountPrice: 760000,
    discountPercentage: 20,
    image: "https://images.unsplash.com/photo-1601049676869-702ea24cfd58?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "beauty",
    isFavorite: true,
    isNew: true,
  },
  {
    id: 20,
    name: "پالت سایه چشم مک با 12 رنگ متنوع",
    price: 2200000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1596704017254-9b463ced43e6?q=80&w=1594&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.8,
    category: "beauty",
    isFavorite: false,
    isNew: false,
    brand: "MAC",
  },
];

// groceryProducts is now imported from supermarket-data.ts

export const newArrivals: Product[] = [
  {
    id: 23,
    name: "کنسول بازی پلی استیشن 5 با ظرفیت 1 ترابایت",
    price: 24500000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?q=80&w=1427&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.9,
    category: "electronics",
    isFavorite: false,
    isNew: true,
    brand: "Sony",
    specs: {
      "پردازنده": "AMD Zen 2",
      "حافظه": "16GB GDDR6",
      "ذخیره‌سازی": "1TB SSD",
      "رزولوشن": "تا 8K"
    }
  },
  {
    id: 24,
    name: "تابلو نقاشی مدرن طرح انتزاعی",
    price: 3500000,
    discountPrice: undefined,
    discountPercentage: undefined,
    image: "https://images.unsplash.com/photo-1549887552-cb1071d3e5ca?q=80&w=1371&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "home",
    isFavorite: true,
    isNew: true,
  },
];

// Combine all products for global search including coffee and sports
export const allProducts: Product[] = [
  ...featuredProducts,
  ...discountedProducts,
  ...homeProducts,
  ...beautyProducts,
  ...groceryProducts,
  ...newArrivals,
  ...coffeeProducts,
  ...sportsProducts,
  ...beautyCatalog,
];
