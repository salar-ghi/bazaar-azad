import React from 'react';
import { Button } from '@/components/ui/button';
import { Coffee, Flame, Leaf, Droplets, Timer, Gift, Sparkles, CupSoda } from 'lucide-react';

const profiles = [
  {
    title: 'پروفایل میوه‌ای و روشن',
    desc: 'اسیدیته زنده، نت‌های توت و مرکبات',
    notes: ['توت‌فرنگی', 'برگاموت', 'عسل'],
    icon: Leaf,
    gradient: 'from-lime-500/90 to-emerald-600/90',
    intensity: 35,
  },
  {
    title: 'پروفایل کاراملی و متعادل',
    desc: 'شیرینی گرم با بدنه متوسط',
    notes: ['کارامل', 'بادام', 'شکلات شیری'],
    icon: Coffee,
    gradient: 'from-amber-500/90 to-orange-600/90',
    intensity: 65,
  },
  {
    title: 'پروفایل دودی و پرقدرت',
    desc: 'کرمای غلیظ برای عاشقان اسپرسو',
    notes: ['کاکائو تلخ', 'تنباکو', 'چوب دودی'],
    icon: Flame,
    gradient: 'from-stone-700/90 to-amber-900/90',
    intensity: 92,
  },
];

const brews = [
  { title: 'اسپرسو', time: '۲۵ ثانیه', icon: Coffee },
  { title: 'فرنچ پرس', time: '۴ دقیقه', icon: Droplets },
  { title: 'موکاپات', time: '۵ دقیقه', icon: Flame },
  { title: 'کولدبرو', time: '۱۲ ساعت', icon: CupSoda },
];

const CoffeeAromaSection: React.FC = () => (
  <section className="my-10 space-y-6">
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 p-6 md:p-10 text-white">
      {[...Array(6)].map((_, i) => (
        <span
          key={i}
          className="pointer-events-none absolute bottom-10 h-6 w-1.5 rounded-full bg-white/25 blur-[3px] animate-steam"
          style={{ right: `${12 + i * 14}%`, animationDelay: `${i * 0.5}s` }}
        />
      ))}

      <div className="relative text-center mb-8 animate-fade-up">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          پروفایل طعمی
        </span>
        <h2 className="mt-3 text-xl md:text-3xl font-extrabold">ذائقه‌ات را انتخاب کن، فنجانت را بچش</h2>
        <p className="mt-2 text-xs md:text-sm text-amber-100/80 max-w-xl mx-auto leading-6">
          از اسیدیته‌ی روشن صبحگاهی تا کرمای دودی و غلیظ شبانه؛ هر دانه یک شخصیت دارد.
        </p>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
        {profiles.map((p, idx) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="group relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:bg-white/15 animate-fade-up"
              style={{ animationDelay: `${idx * 120}ms` }}
            >
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-white/10 to-transparent group-hover:animate-shimmer" />
              <div className={`relative mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${p.gradient} shadow-lg animate-float-slow`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="relative text-base font-extrabold">{p.title}</h3>
              <p className="relative mt-1 text-[11px] text-white/70">{p.desc}</p>
              <div className="relative mt-4 flex flex-wrap gap-1.5">
                {p.notes.map((n) => (
                  <span key={n} className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] ring-1 ring-white/15">{n}</span>
                ))}
              </div>
              <div className="relative mt-4">
                <div className="flex items-center justify-between text-[10px] text-white/60 mb-1">
                  <span>شدت طعم</span>
                  <span>{p.intensity}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-amber-300 to-orange-500 transition-[width] duration-1000 group-hover:brightness-125"
                    style={{ width: `${p.intensity}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Brew guide + subscription banner */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 rounded-3xl border border-amber-100 bg-white/80 backdrop-blur-xl p-5 md:p-6 animate-fade-up">
        <h3 className="text-base md:text-lg font-extrabold text-amber-950 mb-4">راهنمای دم‌آوری در خانه</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {brews.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="group rounded-2xl border border-amber-100 bg-gradient-to-b from-amber-50 to-white p-4 text-center transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg animate-scale-in"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-700 to-orange-500 text-white transition-transform duration-500 group-hover:rotate-12">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="mt-2 text-xs font-extrabold text-amber-950">{b.title}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-amber-700/70">
                  <Timer className="h-3 w-3" />
                  {b.time}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-amber-900 via-orange-800 to-amber-700 p-6 text-white animate-fade-up">
        <div className="pointer-events-none absolute -top-16 left-0 h-40 w-40 rounded-full bg-orange-400/30 blur-3xl animate-float-slow" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-md">
          <Gift className="h-3.5 w-3.5 text-amber-200" />
          اشتراک ماهانه قهوه
        </span>
        <h3 className="mt-3 text-lg font-extrabold leading-7">هر ماه یک دانه‌ی تازه رُست، درِ خانه‌ی شما</h3>
        <p className="mt-2 text-xs text-white/85 leading-6">ارسال رایگان + ۱۵٪ تخفیف دائمی روی همه نوشیدنی‌ها</p>
        <Button className="mt-4 w-full bg-white text-amber-900 hover:bg-amber-50 font-extrabold rounded-xl">
          فعال‌سازی اشتراک
        </Button>
      </div>
    </div>
  </section>
);

export default CoffeeAromaSection;
