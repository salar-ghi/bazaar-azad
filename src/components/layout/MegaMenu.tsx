import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  Smartphone,
  Shirt,
  Sparkles,
  Home,
  Dumbbell,
  Wind,
  Coffee,
  Gamepad2,
  BookOpen,
  ShoppingBasket,
  ChevronLeft,
  Flame,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SubGroup = {
  title: string;
  items: { label: string; url: string }[];
};

type Category = {
  id: string;
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string; // tailwind text color class for icon
  hot?: boolean;
  groups: SubGroup[];
  banner?: { title: string; subtitle: string; cta: string; url: string };
};

const categories: Category[] = [
  {
    id: 'electronics',
    title: 'کالای دیجیتال',
    url: '/category/electronics',
    icon: Smartphone,
    accent: 'text-sky-600',
    hot: true,
    groups: [
      {
        title: 'موبایل',
        items: [
          { label: 'گوشی موبایل', url: '/category/mobile' },
          { label: 'لوازم جانبی موبایل', url: '/category/mobile' },
          { label: 'پاوربانک', url: '/category/mobile' },
          { label: 'هندزفری و هدفون', url: '/category/mobile' },
        ],
      },
      {
        title: 'کامپیوتر و لپ‌تاپ',
        items: [
          { label: 'لپ‌تاپ و الترابوک', url: '/category/laptop' },
          { label: 'تبلت', url: '/category/laptop' },
          { label: 'مانیتور', url: '/category/laptop' },
          { label: 'لوازم جانبی کامپیوتر', url: '/category/laptop' },
        ],
      },
      {
        title: 'صوتی و تصویری',
        items: [
          { label: 'تلویزیون', url: '/category/electronics' },
          { label: 'اسپیکر', url: '/category/electronics' },
          { label: 'دوربین عکاسی', url: '/category/electronics' },
          { label: 'کنسول بازی', url: '/category/electronics' },
        ],
      },
    ],
    banner: {
      title: 'تخفیف ویژه دیجیتال',
      subtitle: 'تا ۴۰٪ تخفیف روی موبایل و لپ‌تاپ',
      cta: 'مشاهده',
      url: '/category/electronics',
    },
  },
  // {
  //   id: 'fashion',
  //   title: 'مد و پوشاک',
  //   url: '/category/fashion',
  //   icon: Shirt,
  //   accent: 'text-rose-600',
  //   groups: [
  //     {
  //       title: 'پوشاک مردانه',
  //       items: [
  //         { label: 'پیراهن و تی‌شرت', url: '/category/fashion' },
  //         { label: 'شلوار', url: '/category/fashion' },
  //         { label: 'کاپشن و پالتو', url: '/category/fashion' },
  //         { label: 'کفش مردانه', url: '/category/fashion' },
  //       ],
  //     },
  //     {
  //       title: 'پوشاک زنانه',
  //       items: [
  //         { label: 'مانتو', url: '/category/fashion' },
  //         { label: 'شال و روسری', url: '/category/fashion' },
  //         { label: 'کیف زنانه', url: '/category/fashion' },
  //         { label: 'کفش زنانه', url: '/category/fashion' },
  //       ],
  //     },
  //     {
  //       title: 'بچه‌گانه',
  //       items: [
  //         { label: 'پوشاک نوزاد', url: '/category/fashion' },
  //         { label: 'پوشاک پسرانه', url: '/category/fashion' },
  //         { label: 'پوشاک دخترانه', url: '/category/fashion' },
  //       ],
  //     },
  //   ],
  // },
  {
    id: 'beauty',
    title: 'آرایشی و بهداشتی',
    url: '/category/beauty',
    icon: Sparkles,
    accent: 'text-pink-500',
    groups: [
      {
        title: 'آرایشی',
        items: [
          { label: 'لوازم آرایش صورت', url: '/category/beauty' },
          { label: 'لوازم آرایش چشم', url: '/category/beauty' },
          { label: 'لوازم آرایش لب', url: '/category/beauty' },
        ],
      },
      {
        title: 'مراقبت پوست',
        items: [
          { label: 'کرم و لوسیون', url: '/category/beauty' },
          { label: 'ضدآفتاب', url: '/category/beauty' },
          { label: 'پاک‌کننده', url: '/category/beauty' },
        ],
      },
      {
        title: 'بهداشتی',
        items: [
          { label: 'شامپو و نرم‌کننده', url: '/category/beauty' },
          { label: 'دهان و دندان', url: '/category/beauty' },
        ],
      },
    ],
  },
  // {
  //   id: 'home',
  //   title: 'خانه و آشپزخانه',
  //   url: '/category/home',
  //   icon: Home,
  //   accent: 'text-amber-600',
  //   groups: [
  //     {
  //       title: 'لوازم آشپزخانه',
  //       items: [
  //         { label: 'ظروف پخت‌وپز', url: '/category/home' },
  //         { label: 'سرویس غذاخوری', url: '/category/home' },
  //         { label: 'چاقو و قاشق', url: '/category/home' },
  //       ],
  //     },
  //     {
  //       title: 'دکوراسیون',
  //       items: [
  //         { label: 'تابلو و آینه', url: '/category/home' },
  //         { label: 'گلدان', url: '/category/home' },
  //         { label: 'فرش و قالیچه', url: '/category/home' },
  //       ],
  //     },
  //   ],
  // },
  {
    id: 'sports',
    title: 'ورزش و سفر',
    url: '/category/sports',
    icon: Dumbbell,
    accent: 'text-emerald-600',
    groups: [
      {
        title: 'پوشاک ورزشی',
        items: [
          { label: 'کفش ورزشی', url: '/category/sports' },
          { label: 'لباس ورزشی', url: '/category/sports' },
        ],
      },
      {
        title: 'تجهیزات',
        items: [
          { label: 'بدنسازی', url: '/category/sports' },
          { label: 'دوچرخه', url: '/category/sports' },
          { label: 'کوهنوردی', url: '/category/sports' },
        ],
      },
    ],
  },
  {
    id: 'perfume',
    title: 'عطر و ادکلن',
    url: '/category/perfume',
    icon: Wind,
    accent: 'text-violet-600',
    groups: [
      {
        title: 'عطر',
        items: [
          { label: 'عطر مردانه', url: '/category/perfume' },
          { label: 'عطر زنانه', url: '/category/perfume' },
          { label: 'عطر اسپرت', url: '/category/perfume' },
        ],
      },
      {
        title: 'برندهای محبوب',
        items: [
          { label: 'Dior', url: '/category/perfume' },
          { label: 'Chanel', url: '/category/perfume' },
          { label: 'Tom Ford', url: '/category/perfume' },
        ],
      },
    ],
  },
  {
    id: 'coffee',
    title: 'قهوه و نوشیدنی',
    url: '/category/coffee',
    icon: Coffee,
    accent: 'text-amber-800',
    groups: [
      {
        title: 'قهوه',
        items: [
          { label: 'قهوه دانه', url: '/category/coffee' },
          { label: 'قهوه آسیاب شده', url: '/category/coffee' },
          { label: 'کپسول قهوه', url: '/category/coffee' },
        ],
      },
      {
        title: 'تجهیزات',
        items: [
          { label: 'اسپرسو ساز', url: '/category/coffee' },
          { label: 'موکاپات', url: '/category/coffee' },
        ],
      },
    ],
  },
  // {
  //   id: 'toys',
  //   title: 'اسباب‌بازی',
  //   url: '/category/toys',
  //   icon: Gamepad2,
  //   accent: 'text-orange-500',
  //   groups: [
  //     {
  //       title: 'بر اساس سن',
  //       items: [
  //         { label: '۰ تا ۲ سال', url: '/category/toys' },
  //         { label: '۳ تا ۶ سال', url: '/category/toys' },
  //         { label: '۷ سال به بالا', url: '/category/toys' },
  //       ],
  //     },
  //     {
  //       title: 'دسته‌بندی',
  //       items: [
  //         { label: 'فکری و آموزشی', url: '/category/toys' },
  //         { label: 'عروسک', url: '/category/toys' },
  //         { label: 'ماشین کنترلی', url: '/category/toys' },
  //       ],
  //     },
  //   ],
  // },
  // {
  //   id: 'books',
  //   title: 'کتاب و لوازم تحریر',
  //   url: '/category/books',
  //   icon: BookOpen,
  //   accent: 'text-indigo-600',
  //   groups: [
  //     {
  //       title: 'کتاب',
  //       items: [
  //         { label: 'رمان و داستان', url: '/category/books' },
  //         { label: 'کودک و نوجوان', url: '/category/books' },
  //         { label: 'روانشناسی', url: '/category/books' },
  //       ],
  //     },
  //     {
  //       title: 'لوازم تحریر',
  //       items: [
  //         { label: 'دفتر و کاغذ', url: '/category/books' },
  //         { label: 'خودکار و مداد', url: '/category/books' },
  //       ],
  //     },
  //   ],
  // },
  // {
  //   id: 'grocery',
  //   title: 'سوپرمارکت',
  //   url: '/supermarket',
  //   icon: ShoppingBasket,
  //   accent: 'text-green-600',
  //   hot: true,
  //   groups: [
  //     {
  //       title: 'خواربار',
  //       items: [
  //         { label: 'برنج و حبوبات', url: '/supermarket' },
  //         { label: 'روغن و سرکه', url: '/supermarket' },
  //         { label: 'چاشنی و ادویه', url: '/supermarket' },
  //       ],
  //     },
  //     {
  //       title: 'لبنیات و پروتئین',
  //       items: [
  //         { label: 'لبنیات', url: '/supermarket' },
  //         { label: 'گوشت و مرغ', url: '/supermarket' },
  //         { label: 'صبحانه', url: '/supermarket' },
  //       ],
  //     },
  //     {
  //       title: 'میوه و سبزی',
  //       items: [
  //         { label: 'میوه', url: '/category/vegetables' },
  //         { label: 'سبزی تازه', url: '/category/vegetables' },
  //       ],
  //     },
  //   ],
  // },
];

const MegaMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(categories[0].id);
  const active = categories.find(c => c.id === activeId) ?? categories[0];

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={cn(
          'flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors',
          'text-foreground/85 hover:bg-muted hover:text-primary',
          open && 'bg-muted text-primary'
        )}
      >
        <Menu className="h-4 w-4" />
        <span>دسته‌بندی کالاها</span>
      </button>

      {/* Mega panel */}
      <div
        className={cn(
          'absolute right-0 top-full pt-1.5 z-50 transition-all duration-200',
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
        )}
        style={{ width: 'min(960px, 90vw)' }}
      >
        <div className="rounded-2xl overflow-hidden border border-white/60 shadow-2xl bg-white/85 backdrop-blur-xl">
          <div className="grid grid-cols-[240px_1fr]">
            {/* Categories list */}
            <ul className="bg-gradient-to-b from-slate-50/80 to-white/40 py-2 max-h-[460px] overflow-y-auto">
              {categories.map(cat => {
                const Icon = cat.icon;
                const isActive = cat.id === activeId;
                return (
                  <li key={cat.id}>
                    <Link
                      to={cat.url}
                      onMouseEnter={() => setActiveId(cat.id)}
                      className={cn(
                        'flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-all',
                        'border-r-2 border-transparent',
                        isActive
                          ? 'bg-white border-primary text-primary font-semibold shadow-[0_2px_10px_-6px_hsl(var(--primary)/0.4)]'
                          : 'text-gray-700 hover:bg-white/80'
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className={cn('h-5 w-5', cat.accent)} />
                        <span>{cat.title}</span>
                        {cat.hot && (
                          <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-md font-bold">
                            داغ
                          </span>
                        )}
                      </span>
                      <ChevronLeft className="h-4 w-4 opacity-60" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Active category content */}
            <div key={active.id} className="p-6 animate-fade-in">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                <Link
                  to={active.url}
                  className="flex items-center gap-2 font-bold text-gray-900 hover:text-primary transition-colors"
                >
                  <active.icon className={cn('h-5 w-5', active.accent)} />
                  <span>{active.title}</span>
                </Link>
                <Link
                  to={active.url}
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  مشاهده همه
                  <ChevronLeft className="h-3 w-3" />
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6">
                {active.groups.map(group => (
                  <div key={group.title}>
                    <h4 className="text-sm font-bold text-gray-900 mb-3">{group.title}</h4>
                    <ul className="space-y-2">
                      {group.items.map(item => (
                        <li key={item.label}>
                          <Link
                            to={item.url}
                            className="text-sm text-gray-600 hover:text-primary hover:translate-x-[-2px] inline-block transition-all"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {active.banner && (
                <Link
                  to={active.banner.url}
                  className="mt-5 flex items-center justify-between gap-4 rounded-xl p-4 bg-gradient-to-l from-primary/10 via-primary/5 to-transparent border border-primary/20 hover:border-primary/40 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/15 flex items-center justify-center">
                      <Flame className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{active.banner.title}</p>
                      <p className="text-xs text-gray-600">{active.banner.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-primary group-hover:translate-x-[-3px] transition-transform flex items-center gap-1">
                    {active.banner.cta}
                    <ChevronLeft className="h-4 w-4" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MegaMenu;
