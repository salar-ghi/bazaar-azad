import React from 'react';
import { Button } from '@/components/ui/button';
import { Gift, Sparkles, Crown, Wind, Flower2, Trees, Citrus, Flame } from 'lucide-react';

const collections = [
  {
    title: 'کالکشن گلی',
    desc: 'رز، یاس و شکوفه‌های بهاری',
    icon: Flower2,
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop',
    tint: 'from-pink-600/80 to-rose-900/80',
  },
  {
    title: 'کالکشن چوبی',
    desc: 'عود، صندل و امضای گرم',
    icon: Trees,
    image: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?q=80&w=800&auto=format&fit=crop',
    tint: 'from-amber-700/80 to-stone-900/85',
  },
  {
    title: 'کالکشن مرکباتی',
    desc: 'خنکی لیمو و برگاموت',
    icon: Citrus,
    image: 'https://images.unsplash.com/photo-1610461888750-10bfc601b874?q=80&w=800&auto=format&fit=crop',
    tint: 'from-lime-600/75 to-emerald-900/85',
  },
  {
    title: 'کالکشن شرقی',
    desc: 'وانیل، امبر و ادویه',
    icon: Flame,
    image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?q=80&w=800&auto=format&fit=crop',
    tint: 'from-purple-700/80 to-indigo-950/85',
  },
];

const PerfumeCollections: React.FC = () => {
  return (
    <section className="my-10">
      <div className="mb-5 flex items-end justify-between animate-fade-up">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold text-purple-700">
            <Wind className="h-3.5 w-3.5" />
            بر اساس حس شما
          </span>
          <h2 className="mt-2 text-lg md:text-2xl font-extrabold text-purple-950">کالکشن‌های رایحه</h2>
        </div>
        <span className="text-[11px] text-purple-700/70 hidden sm:block">با لمس هر کارت، رایحه را کشف کنید</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {collections.map((c, idx) => {
          const Icon = c.icon;
          return (
            <button
              key={c.title}
              type="button"
              className="group relative h-44 md:h-60 overflow-hidden rounded-2xl text-right shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl animate-fade-up"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <img
                src={c.image}
                alt={c.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-125"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${c.tint}`} />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                {[...Array(4)].map((_, i) => (
                  <span
                    key={i}
                    className="absolute bottom-8 h-1.5 w-1.5 rounded-full bg-white/70 animate-waft"
                    style={{ right: `${18 + i * 18}%`, animationDelay: `${i * 0.4}s` }}
                  />
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 text-white">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md transition-transform duration-500 group-hover:rotate-12">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-2 text-sm md:text-base font-extrabold">{c.title}</h3>
                <p className="text-[11px] text-white/80 line-clamp-1">{c.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Gift / discovery banner */}
      <div className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-l from-purple-900 via-fuchsia-800 to-pink-700 p-6 md:p-9 text-white animate-fade-up">
        <div className="pointer-events-none absolute -top-20 right-10 h-52 w-52 rounded-full bg-pink-400/25 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 left-0 h-56 w-56 rounded-full bg-purple-400/25 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-md">
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              باکس کشف رایحه
            </span>
            <h3 className="mt-3 text-lg md:text-2xl font-extrabold leading-8">
              ۵ سمپل لوکس بگیرید، رایحه‌ی خودتان را پیدا کنید
            </h3>
            <p className="mt-2 text-xs md:text-sm text-white/85 leading-6">
              هزینه‌ی باکس کشف، هنگام خرید عطر کامل به شما بازمی‌گردد. مناسب هدیه و تجربه‌ی بویایی بدون ریسک.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 md:shrink-0">
            <Button size="lg" className="bg-white text-purple-800 hover:bg-purple-50 font-extrabold rounded-xl">
              <Gift className="ml-2 h-4 w-4" />
              سفارش باکس کشف
            </Button>
            <Button size="lg" variant="outline" className="border-white/50 bg-white/10 text-white hover:bg-white/20 rounded-xl backdrop-blur-md">
              <Sparkles className="ml-2 h-4 w-4" />
              مشاوره رایگان رایحه
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PerfumeCollections;
