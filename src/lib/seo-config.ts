/**
 * SEO copy for category and key pages. Centralized so titles/descriptions
 * stay consistent and easy to tune for search ranking.
 */
export interface PageSeo {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}

export const categorySeo: Record<string, PageSeo> = {
  supermarket: {
    title: 'سوپرمارکت آنلاین | خرید مواد غذایی و خواربار با تحویل سریع',
    description: 'سفارش آنلاین مواد غذایی، خواربار، لبنیات، نوشیدنی و پروتئین از سوپرمارکت bazarAzad با قیمت مناسب، تخفیف ویژه و ارسال سریع به سراسر کشور.',
    path: '/supermarket',
    keywords: ['سوپرمارکت آنلاین', 'خرید خواربار', 'مواد غذایی', 'لبنیات', 'تحویل سریع'],
  },
  vegetables: {
    title: 'میوه و سبزیجات تازه | خرید آنلاین ارگانیک',
    description: 'خرید میوه و سبزیجات تازه و ارگانیک با تضمین سلامت و کیفیت. ارسال سریع و قیمت رقابتی در bazarAzad.',
    path: '/category/vegetables',
    keywords: ['میوه تازه', 'سبزیجات ارگانیک', 'خرید آنلاین میوه'],
  },
  perfume: {
    title: 'عطر و ادکلن اصل | خرید آنلاین برندهای معتبر',
    description: 'خرید آنلاین انواع عطر و ادکلن مردانه و زنانه از برندهای اصل با ضمانت اصالت کالا، ارسال سریع و قیمت مناسب.',
    path: '/category/perfume',
    keywords: ['عطر اصل', 'ادکلن مردانه', 'ادکلن زنانه', 'خرید عطر'],
  },
  beauty: {
    title: 'لوازم آرایشی و بهداشتی اصل | فروشگاه آنلاین',
    description: 'خرید آنلاین لوازم آرایشی و بهداشتی اصل از برندهای معتبر دنیا با ضمانت اصالت و ارسال سریع.',
    path: '/category/beauty',
    keywords: ['لوازم آرایشی', 'بهداشتی', 'لوازم آرایش اصل'],
  },
  coffee: {
    title: 'قهوه و کافی | خرید دانه قهوه و لوازم قهوه‌سازی',
    description: 'خرید آنلاین انواع دانه قهوه تخصصی، اسپرسو، کاپوچینو و تجهیزات قهوه‌سازی با کیفیت برتر در bazarAzad.',
    path: '/category/coffee',
    keywords: ['دانه قهوه', 'اسپرسو', 'قهوه تخصصی'],
  },
  sports: {
    title: 'لوازم ورزشی | خرید آنلاین تجهیزات ورزشی',
    description: 'خرید آنلاین لوازم و تجهیزات ورزشی، پوشاک ورزشی، کفش و مکمل از برندهای معتبر با ارسال سریع.',
    path: '/category/sports',
    keywords: ['لوازم ورزشی', 'کفش ورزشی', 'پوشاک ورزشی'],
  },
  books: {
    title: 'کتاب و لوازم التحریر | فروشگاه آنلاین',
    description: 'خرید آنلاین کتاب، رمان، کتاب درسی و انواع لوازم التحریر با گستره‌ای از پرفروش‌ترین عناوین در bazarAzad.',
    path: '/category/books',
    keywords: ['خرید کتاب', 'لوازم التحریر', 'رمان', 'کتاب درسی'],
  },
  toys: {
    title: 'اسباب‌بازی و سرگرمی کودکان | خرید آنلاین',
    description: 'انواع اسباب‌بازی، بازی فکری و سرگرمی برای کودکان در سنین مختلف با تضمین سلامت و کیفیت در bazarAzad.',
    path: '/category/toys',
    keywords: ['اسباب‌بازی', 'بازی فکری', 'سرگرمی کودک'],
  },
  electronics: {
    title: 'کالای دیجیتال و الکترونیک | خرید آنلاین',
    description: 'خرید آنلاین انواع کالای دیجیتال، لپ‌تاپ، تبلت، هدفون و لوازم جانبی الکترونیکی با ضمانت اصالت و گارانتی معتبر.',
    path: '/category/electronics',
    keywords: ['کالای دیجیتال', 'لپ‌تاپ', 'هدفون', 'الکترونیک'],
  },
  mobile: {
    title: 'گوشی موبایل | خرید آنلاین با گارانتی اصلی',
    description: 'خرید آنلاین انواع گوشی موبایل سامسونگ، اپل، شیائومی و سایر برندها با گارانتی اصلی و بهترین قیمت در bazarAzad.',
    path: '/category/mobile',
    keywords: ['گوشی موبایل', 'سامسونگ', 'آیفون', 'شیائومی', 'خرید موبایل'],
  },
  laptop: {
    title: 'لپ‌تاپ و نوت‌بوک | خرید آنلاین با گارانتی',
    description: 'خرید آنلاین انواع لپ‌تاپ گیمینگ، اداری و دانشجویی از برندهای ایسوس، لنوو، اچ‌پی و اپل با گارانتی معتبر.',
    path: '/category/laptop',
    keywords: ['لپ‌تاپ', 'نوت‌بوک', 'گیمینگ', 'مک‌بوک'],
  },
};

export const pageSeo: Record<string, PageSeo> = {
  basket: {
    title: 'سبد خرید',
    description: 'مرور کالاهای انتخابی در سبد خرید bazarAzad و نهایی کردن سفارش با امنیت کامل.',
    path: '/basket',
  },
  checkout: {
    title: 'تکمیل سفارش',
    description: 'پرداخت امن و تکمیل سفارش در bazarAzad با چند درگاه پرداخت معتبر.',
    path: '/checkout',
  },
  wishlist: {
    title: 'لیست علاقه‌مندی‌ها',
    description: 'مدیریت و مشاهده محصولات مورد علاقه شما در bazarAzad، با امکان اشتراک‌گذاری.',
    path: '/wishlist',
  },
  compare: {
    title: 'مقایسه محصولات',
    description: 'مقایسه دقیق مشخصات و قیمت محصولات در bazarAzad برای انتخاب بهترین گزینه خرید.',
    path: '/compare',
  },
  login: {
    title: 'ورود به حساب کاربری',
    description: 'ورود به حساب کاربری bazarAzad برای دسترسی به سفارش‌ها، علاقه‌مندی‌ها و امکانات ویژه.',
    path: '/auth/login',
  },
  register: {
    title: 'ثبت‌نام',
    description: 'ساخت حساب کاربری در bazarAzad و دسترسی به خرید آسان، پیگیری سفارش‌ها و تخفیف‌های ویژه.',
    path: '/auth/register',
  },
};
