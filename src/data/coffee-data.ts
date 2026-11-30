
import { Product } from '@/types/product';

const rawCoffeeProducts: Product[] = [
  // Coffee Products
  {
    id: 301,
    name: "قهوه اسپرسو ایتالیایی لاواتزا",
    price: 450000,
    discountPrice: 400000,
    discountPercentage: 11,
    image: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?q=80&w=800&auto=format&fit=crop",
    rating: 4.8,
    category: "coffee",
    brand: "Lavazza",
    isNew: true,
    description: "قهوه اسپرسو درجه یک ایتالیایی با عطر و طعم بی‌نظیر",
    specs: {
      "نوع قهوه": "اسپرسو",
      "منشاء": "ایتالیا",
      "وزن": "1 کیلوگرم",
      "برشته کاری": "تیره",
      "درصد عربیکا": "100%"
    }
  },
  {
    id: 302,
    name: "دستگاه اسپرسو ساز بریویل Barista Pro",
    price: 28500000,
    discountPrice: 25650000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1587080413959-06b859fb107d?q=80&w=800&auto=format&fit=crop",
    rating: 4.9,
    category: "coffee",
    brand: "Breville",
    isNew: true,
    description: "دستگاه اسپرسو ساز حرفه‌ای با آسیاب داخلی",
    specs: {
      "نوع": "دستگاه اسپرسو",
      "قدرت": "1680 وات",
      "فشار": "15 بار",
      "مخزن آب": "2 لیتر",
      "آسیاب": "داخلی 30 تنظیم"
    }
  },
  {
    id: 303,
    name: "قهوه عربیکا کلمبیا سوپریمو",
    price: 620000,
    image: "https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?q=80&w=800&auto=format&fit=crop",
    rating: 4.9,
    category: "coffee",
    brand: "Colombian Premium",
    description: "قهوه عربیکا ممتاز کلمبیا با طعم شکلاتی",
    specs: {
      "نوع قهوه": "عربیکا",
      "منشاء": "کلمبیا",
      "وزن": "500 گرم",
      "برشته کاری": "متوسط",
      "نت‌های طعمی": "شکلات، آجیل"
    }
  },
  {
    id: 304,
    name: "فرنچ پرس بودوم Chambord",
    price: 285000,
    discountPrice: 242000,
    discountPercentage: 15,
    image: "https://images.unsplash.com/photo-1572119865084-43c285814d63?q=80&w=800&auto=format&fit=crop",
    rating: 4.6,
    category: "coffee",
    brand: "Bodum",
    description: "فرنچ پرس شیشه‌ای با بدنه استیل ضد زنگ",
    specs: {
      "نوع": "فرنچ پرس",
      "جنس": "شیشه بوروسیلیکات و استیل",
      "ظرفیت": "1 لیتر",
      "تعداد فنجان": "8 فنجان"
    }
  },
  {
    id: 305,
    name: "قهوه ترک محمد افندی",
    price: 320000,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
    rating: 4.5,
    category: "coffee",
    brand: "Mehmet Efendi",
    description: "قهوه ترک آسیاب شده اصل استانبول",
    specs: {
      "نوع قهوه": "ترک",
      "منشاء": "ترکیه",
      "وزن": "500 گرم",
      "آسیاب": "فوق ریز"
    }
  },
  {
    id: 306,
    name: "آسیاب قهوه باراتزا Encore",
    price: 5450000,
    discountPrice: 4900000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1585494156145-1c60a4fe952b?q=80&w=800&auto=format&fit=crop",
    rating: 4.7,
    category: "coffee",
    brand: "Baratza",
    description: "آسیاب قهوه برقی با تنظیمات 40 سطحی",
    specs: {
      "نوع": "آسیاب برقی",
      "قدرت": "110 وات",
      "تنظیمات": "40 سطح",
      "ظرفیت": "280 گرم",
      "نوع تیغه": "مخروطی استیل"
    }
  },
  {
    id: 307,
    name: "قهوه اسپشیالتی اتیوپی Yirgacheffe",
    price: 890000,
    discountPrice: 800000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?q=80&w=800&auto=format&fit=crop",
    rating: 4.9,
    category: "coffee",
    brand: "Ethiopian Origin",
    isNew: true,
    description: "قهوه اسپشیالتی با نت‌های گلی و میوه‌ای",
    specs: {
      "نوع قهوه": "اسپشیالتی",
      "منشاء": "اتیوپی - یرگاچفه",
      "وزن": "250 گرم",
      "برشته کاری": "روشن",
      "امتیاز SCA": "88+"
    }
  },
  {
    id: 308,
    name: "کمکس کلاسیک 6 فنجانی",
    price: 1200000,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop",
    rating: 4.7,
    category: "coffee",
    brand: "Chemex",
    description: "کمکس شیشه‌ای کلاسیک برای دم‌آوری",
    specs: {
      "نوع": "کمکس",
      "جنس": "شیشه بوروسیلیکات",
      "ظرفیت": "6 فنجان",
      "ساخت": "آمریکا"
    }
  },
  {
    id: 309,
    name: "موکاپات بیالتی Moka Express",
    price: 950000,
    discountPrice: 850000,
    discountPercentage: 11,
    image: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?q=80&w=800&auto=format&fit=crop",
    rating: 4.6,
    category: "coffee",
    brand: "Bialetti",
    description: "موکاپات اصل ایتالیایی 6 فنجانی",
    specs: {
      "نوع": "موکاپات",
      "جنس": "آلومینیوم",
      "ظرفیت": "6 فنجان",
      "مناسب برای": "گاز و برقی"
    }
  },
  {
    id: 310,
    name: "قهوه دانه استارباکس Pike Place",
    price: 580000,
    image: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?q=80&w=800&auto=format&fit=crop",
    rating: 4.4,
    category: "coffee",
    brand: "Starbucks",
    description: "قهوه دانه با طعم متعادل و مناسب روزانه",
    specs: {
      "نوع قهوه": "ترکیبی",
      "منشاء": "آمریکای لاتین",
      "وزن": "1 کیلوگرم",
      "برشته کاری": "متوسط"
    }
  },
  {
    id: 311,
    name: "کتل گوزنک قهوه Fellow Stagg EKG",
    price: 4500000,
    discountPrice: 4050000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=800&auto=format&fit=crop",
    rating: 4.8,
    category: "coffee",
    brand: "Fellow",
    isNew: true,
    description: "کتل برقی با کنترل دقیق دما",
    specs: {
      "نوع": "کتل برقی",
      "ظرفیت": "0.9 لیتر",
      "کنترل دما": "دیجیتال",
      "محدوده دما": "57-100 درجه",
      "قدرت": "1200 وات"
    }
  },
  {
    id: 312,
    name: "ترازوی قهوه Acaia Pearl",
    price: 6500000,
    image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=800&auto=format&fit=crop",
    rating: 4.9,
    category: "coffee",
    brand: "Acaia",
    description: "ترازوی دقیق قهوه با اتصال بلوتوث",
    specs: {
      "نوع": "ترازوی دیجیتال",
      "دقت": "0.1 گرم",
      "حداکثر وزن": "2 کیلوگرم",
      "اتصال": "بلوتوث",
      "باتری": "لیتیوم-یون قابل شارژ"
    }
  }
];

export const coffeeProducts: Product[] = rawCoffeeProducts.map((p, idx) => {
  const isBeanOrGround = Boolean(p.specs?.["نوع قهوه"]);
  return {
    ...p,
    isFastDelivery: idx % 2 === 0,
    stockQuantity: idx % 4 === 1 ? 3 : 18,
    sellerRating: Math.min(5, Number((p.rating - 0.1).toFixed(1))),
    variants:
      p.variants ??
      (isBeanOrGround
        ? [
            {
              name: "وزن بسته",
              type: "capacity" as const,
              displayOrder: 0,
              options: [
                { name: "250 گرم", value: "250g", priceAdjustment: -120000, isAvailable: true },
                { name: "500 گرم", value: "500g", priceAdjustment: 0, isAvailable: true },
                { name: "1 کیلوگرم", value: "1kg", priceAdjustment: 260000, isAvailable: true },
              ],
            },
          ]
        : [
            {
              name: "رنگ",
              type: "color" as const,
              displayOrder: 0,
              options: [
                { name: "استیل نقره‌ای", value: "#cbd5e1", isAvailable: true },
                { name: "مشکی مات", value: "#171717", isAvailable: true },
              ],
            },
          ]),
  };
});

export const coffeeTypes = [
  "همه انواع",
  "اسپرسو",
  "عربیکا",
  "روبوستا",
  "قهوه ترک",
  "فرنچ روست",
  "کولد برو",
  "اسپشیالتی"
];

export const coffeeBrands = [
  "همه برندها",
  "Lavazza",
  "Illy",
  "Starbucks",
  "Colombian Premium",
  "Mehmet Efendi",
  "Blue Bottle",
  "Breville",
  "Baratza"
];

export const coffeeEquipment = [
  "همه تجهیزات",
  "دستگاه اسپرسو",
  "فرنچ پرس",
  "آسیاب قهوه",
  "موکاپات",
  "کمکس",
  "کتل",
  "لوازم جانبی"
];
