
import { Product } from '@/types/product';

const rawPerfumeProducts: Product[] = [
  // Women's Perfumes
  {
    id: 201,
    name: "شانل نامبر 5",
    price: 2500000,
    discountPrice: 2200000,
    discountPercentage: 12,
    image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?q=80&w=400&auto=format&fit=crop",
    rating: 4.9,
    category: "perfume",
    brand: "Chanel",
    description: "عطر کلاسیک و لوکس زنانه شانل",
    specs: {
      "جنسیت": "زنانه",
      "نوع عطر": "ادو پرفیوم",
      "حجم": "100ml",
      "برند": "Chanel"
    }
  },
  {
    id: 202,
    name: "دیور ساووژ",
    price: 1800000,
    discountPrice: 1650000,
    discountPercentage: 8,
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=400&auto=format&fit=crop",
    rating: 4.8,
    category: "perfume",
    brand: "Dior",
    description: "عطر مردانه مدرن و جذاب",
    specs: {
      "جنسیت": "مردانه",
      "نوع عطر": "ادو تویلت",
      "حجم": "100ml",
      "برند": "Dior"
    }
  },
  {
    id: 203,
    name: "تام فورد بلک ارکید",
    price: 3200000,
    image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?q=80&w=400&auto=format&fit=crop",
    rating: 4.7,
    category: "perfume",
    brand: "Tom Ford",
    description: "عطر لوکس و مرموز زنانه",
    specs: {
      "جنسیت": "زنانه",
      "نوع عطر": "ادو پرفیوم",
      "حجم": "50ml",
      "برند": "Tom Ford"
    }
  },
  {
    id: 204,
    name: "ورساچه اروس",
    price: 1200000,
    discountPrice: 1050000,
    discountPercentage: 13,
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=400&auto=format&fit=crop",
    rating: 4.6,
    category: "perfume",
    brand: "Versace",
    description: "عطر مردانه قدرتمند و جذاب",
    specs: {
      "جنسیت": "مردانه",
      "نوع عطر": "ادو تویلت",
      "حجم": "100ml",
      "برند": "Versace"
    }
  },
  {
    id: 205,
    name: "لانکوم لا ویه است بل",
    price: 1950000,
    image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?q=80&w=400&auto=format&fit=crop",
    rating: 4.8,
    category: "perfume",
    brand: "Lancome",
    description: "عطر شاد و زیبای زنانه",
    specs: {
      "جنسیت": "زنانه",
      "نوع عطر": "ادو پرفیوم",
      "حجم": "75ml",
      "برند": "Lancome"
    }
  },
  {
    id: 206,
    name: "کالوین کلاین وان",
    price: 950000,
    discountPrice: 850000,
    discountPercentage: 11,
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=400&auto=format&fit=crop",
    rating: 4.5,
    category: "perfume",
    brand: "Calvin Klein",
    description: "عطر یونی‌سکس مدرن و تازه",
    specs: {
      "جنسیت": "یونی‌سکس",
      "نوع عطر": "ادو تویلت",
      "حجم": "100ml",
      "برند": "Calvin Klein"
    }
  }
];

export const perfumeProducts: Product[] = rawPerfumeProducts.map((p, idx) => ({
  ...p,
  isFastDelivery: idx % 2 === 0,
  stockQuantity: idx % 3 === 0 ? 4 : 15,
  sellerRating: Math.min(5, Number((p.rating - 0.1).toFixed(1))),
  variants: p.variants ?? [
    {
      name: "حجم",
      type: "capacity",
      displayOrder: 0,
      options: [
        { name: "50ml", value: "50ml", priceAdjustment: -450000, isAvailable: true },
        { name: "100ml", value: "100ml", priceAdjustment: 0, isAvailable: true },
      ],
    },
  ],
}));

export const perfumeBrands = [
  "همه برندها",
  "Chanel",
  "Dior", 
  "Tom Ford",
  "Versace",
  "Lancome",
  "Calvin Klein",
  "Gucci",
  "Armani"
];

export const perfumeTypes = [
  "همه انواع",
  "ادو پرفیوم",
  "ادو تویلت",
  "ادکلن",
  "عطر طبیعی"
];

export const perfumeGenders = [
  "همه",
  "زنانه",
  "مردانه", 
  "یونی‌سکس"
];
