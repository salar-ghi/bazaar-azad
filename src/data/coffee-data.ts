
import { Product } from '@/types/product';

export const coffeeProducts: Product[] = [
  // Coffee Products
  {
    id: 301,
    name: "قهوه اسپرسو ایتالیایی",
    price: 450000,
    discountPrice: 400000,
    discountPercentage: 11,
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=400&auto=format&fit=crop",
    rating: 4.8,
    category: "coffee",
    brand: "Lavazza",
    description: "قهوه اسپرسو درجه یک ایتالیایی",
    specs: {
      "نوع قهوه": "اسپرسو",
      "منشاء": "ایتالیا",
      "وزن": "1 کیلوگرم",
      "برشته کاری": "تیره"
    }
  },
  {
    id: 302,
    name: "دستگاه اسپرسو ساز",
    price: 8500000,
    discountPrice: 7650000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=400&auto=format&fit=crop",
    rating: 4.7,
    category: "coffee",
    brand: "Breville",
    description: "دستگاه اسپرسو ساز نیمه اتوماتیک",
    specs: {
      "نوع": "دستگاه اسپرسو",
      "قدرت": "1450 وات",
      "فشار": "15 بار",
      "مخزن آب": "2 لیتر"
    }
  },
  {
    id: 303,
    name: "قهوه عربیکا کلمبیا",
    price: 620000,
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=400&auto=format&fit=crop",
    rating: 4.9,
    category: "coffee",
    brand: "Colombian Premium",
    description: "قهوه عربیکا ممتاز کلمبیا",
    specs: {
      "نوع قهوه": "عربیکا",
      "منشاء": "کلمبیا",
      "وزن": "500 گرم",
      "برشته کاری": "متوسط"
    }
  },
  {
    id: 304,
    name: "فرنچ پرس شیشه‌ای",
    price: 185000,
    discountPrice: 165000,
    discountPercentage: 11,
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=400&auto=format&fit=crop",
    rating: 4.6,
    category: "coffee",
    brand: "Bodum",
    description: "فرنچ پرس شیشه‌ای با بدنه استیل",
    specs: {
      "نوع": "فرنچ پرس",
      "جنس": "شیشه و استیل",
      "ظرفیت": "1 لیتر",
      "رنگ": "مشکی"
    }
  },
  {
    id: 305,
    name: "قهوه ترک اصل",
    price: 320000,
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=400&auto=format&fit=crop",
    rating: 4.5,
    category: "coffee",
    brand: "Turkish Delight",
    description: "قهوه ترک آسیاب شده اصل",
    specs: {
      "نوع قهوه": "ترک",
      "منشاء": "ترکیه",
      "وزن": "500 گرم",
      "آسیاب": "فوق ریز"
    }
  },
  {
    id: 306,
    name: "آسیاب قهوه برقی",
    price: 2450000,
    discountPrice: 2200000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=400&auto=format&fit=crop",
    rating: 4.7,
    category: "coffee",
    brand: "Baratza",
    description: "آسیاب قهوه برقی با تنظیمات متنوع",
    specs: {
      "نوع": "آسیاب برقی",
      "قدرت": "110 وات",
      "تنظیمات": "40 سطح",
      "ظرفیت": "280 گرم"
    }
  }
];

export const coffeeTypes = [
  "همه انواع",
  "اسپرسو",
  "عربیکا",
  "روبوستا",
  "قهوه ترک",
  "فرنچ روست",
  "کولد برو"
];

export const coffeeBrands = [
  "همه برندها",
  "Lavazza",
  "Illy",
  "Starbucks",
  "Colombian Premium",
  "Turkish Delight",
  "Blue Bottle"
];

export const coffeeEquipment = [
  "همه تجهیزات",
  "دستگاه اسپرسو",
  "فرنچ پرس",
  "آسیاب قهوه",
  "موکاپات",
  "کمکس",
  "لوازم جانبی"
];
