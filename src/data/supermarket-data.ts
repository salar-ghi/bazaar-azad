
import { Product } from '@/types/product';

export const groceryProducts: Product[] = [
  // Dairy Products
  {
    id: 101,
    name: "شیر کم چرب ۱.۵٪ پگاه",
    price: 72000,
    discountPrice: 65000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=1472&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.5,
    category: "dairy",
    isFavorite: false,
    isNew: false,
    description: "شیر کم‌چرب ۱.۵٪ پگاه در بسته‌بندی یک لیتری، غنی شده با ویتامین D و کلسیم"
  },
  {
    id: 102,
    name: "ماست پروبیوتیک کاله - ۹۰۰ گرم",
    price: 85000,
    discountPrice: null,
    discountPercentage: null,
    image: "https://images.unsplash.com/photo-1562114808-b4b33cf60f4f?q=80&w=1471&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "dairy",
    isFavorite: true,
    isNew: true,
    description: "ماست پروبیوتیک کاله حاوی باکتری‌های مفید و ۳.۲٪ چربی با طعم طبیعی"
  },
  {
    id: 103,
    name: "پنیر سفید پاستوریزه پگاه - ۴۰۰ گرم",
    price: 95000,
    discountPrice: 85000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?q=80&w=1473&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.4,
    category: "dairy",
    isFavorite: false,
    isNew: false,
    description: "پنیر سفید پاستوریزه پگاه ۴۰۰ گرمی با طعم ملایم و کرمی، مناسب برای صبحانه"
  },

  // Protein Products
  {
    id: 104,
    name: "گوشت چرخ کرده مخلوط گوساله و گوسفند - ۵۰۰ گرم",
    price: 280000,
    discountPrice: null,
    discountPercentage: null,
    image: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.6,
    category: "protein",
    isFavorite: false,
    isNew: false,
    description: "گوشت چرخ‌کرده مخلوط گوساله و گوسفند با نسبت ۷۰/۳۰، چربی استاندارد و بسته‌بندی بهداشتی"
  },
  {
    id: 105,
    name: "سینه مرغ بدون پوست - ۱ کیلوگرم",
    price: 180000,
    discountPrice: 162000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.8,
    category: "protein",
    isFavorite: true,
    isNew: false,
    description: "سینه مرغ تازه بدون پوست و استخوان، بسته‌بندی شده در شرایط بهداشتی"
  },
  {
    id: 106,
    name: "ماهی قزل‌آلا تازه - ۸۰۰ گرم",
    price: 260000,
    discountPrice: 234000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "protein",
    isFavorite: false,
    isNew: true,
    description: "ماهی قزل‌آلای تازه پرورشی، شکم‌خالی و تمیز‌شده، غنی از امگا ۳"
  },

  // Nuts & Dried Fruits
  {
    id: 107,
    name: "پسته اکبری - ۵۰۰ گرم",
    price: 480000,
    discountPrice: null,
    discountPercentage: null,
    image: "https://images.unsplash.com/photo-1574570093378-83261b23760a?q=80&w=1436&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.9,
    category: "nuts",
    isFavorite: true,
    isNew: false,
    description: "پسته اکبری درجه یک، فرآوری‌شده به روش سنتی و بدون نمک"
  },
  {
    id: 108,
    name: "بادام خام - ۵۰۰ گرم",
    price: 320000,
    discountPrice: 288000,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1508061325159-7d2e92e44f3a?q=80&w=1587&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.6,
    category: "nuts",
    isFavorite: false,
    isNew: false,
    description: "بادام خام ایرانی درجه یک، سرشار از ویتامین E و منیزیم"
  },

  // Drinks
  {
    id: 109,
    name: "آب معدنی دماوند - بسته ۶ عددی",
    price: 58000,
    discountPrice: null,
    discountPercentage: null,
    image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=1336&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.3,
    category: "drinks",
    isFavorite: false,
    isNew: false,
    description: "آب معدنی طبیعی دماوند، بسته ۶ عددی ۱.۵ لیتری"
  },
  {
    id: 110,
    name: "آبمیوه پرتقال سن‌ایچ - ۱ لیتر",
    price: 85000,
    discountPrice: 76500,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?q=80&w=1287&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.5,
    category: "drinks",
    isFavorite: true,
    isNew: true,
    description: "آبمیوه ۱۰۰٪ طبیعی پرتقال سن‌ایچ، بدون مواد نگهدارنده و قند افزوده"
  },

  // Snacks
  {
    id: 111,
    name: "چیپس سیب‌زمینی ساده مزمز - ۷۵ گرم",
    price: 42000,
    discountPrice: 37800,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.4,
    category: "snacks",
    isFavorite: false,
    isNew: false,
    description: "چیپس سیب‌زمینی ساده با طعم نمک طبیعی، ترد و خوش‌طعم"
  },
  {
    id: 112,
    name: "پفک نمکی چی توز - بسته ۱۰۰ گرمی",
    price: 38000,
    discountPrice: null,
    discountPercentage: null,
    image: "https://images.unsplash.com/photo-1621447504864-d8686e12698c?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.2,
    category: "snacks",
    isFavorite: true,
    isNew: false,
    description: "پفک نمکی چی توز با طعم پنیر، مناسب برای تنقلات روزانه"
  },

  // Condiments
  {
    id: 113,
    name: "سس کچاپ دلپذیر - ۵۰۰ گرم",
    price: 62000,
    discountPrice: 55800,
    discountPercentage: 10,
    image: "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.6,
    category: "condiments",
    isFavorite: false,
    isNew: false,
    description: "سس کچاپ دلپذیر با طعم گوجه‌فرنگی طبیعی، مناسب انواع فست‌فود و غذاها"
  },
  {
    id: 114,
    name: "سس مایونز دلپذیر - ۵۰۰ گرم",
    price: 68000,
    discountPrice: null,
    discountPercentage: null,
    image: "https://images.unsplash.com/photo-1588737495153-29eb9d113328?q=80&w=1567&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
    category: "condiments",
    isFavorite: true,
    isNew: true,
    description: "سس مایونز دلپذیر با طعمی دلچسب و قوام مناسب، مناسب انواع سالاد و ساندویچ"
  }
];
