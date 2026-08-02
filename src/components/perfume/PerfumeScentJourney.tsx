import React from 'react';
import { Sparkles, Droplets, Wind, Flame } from 'lucide-react';

const notes = [
  {
    title: 'نت‌های آغازین',
    subtitle: 'اولین برخورد، ۱۵ دقیقه نخست',
    items: ['برگاموت', 'لیموترش', 'گلابی', 'فلفل صورتی'],
    icon: Wind,
    gradient: 'from-sky-400/90 to-cyan-500/90',
    glow: 'bg-cyan-300/30',
  },
  {
    title: 'نت‌های میانی',
    subtitle: 'قلب رایحه، تا ۴ ساعت',
    items: ['رز دمشقی', 'یاس', 'زعفران', 'گل یخ'],
    icon: Droplets,
    gradient: 'from-fuchsia-500/90 to-pink-500/90',
    glow: 'bg-pink-300/30',
  },
  {
    title: 'نت‌های پایه',
    subtitle: 'ماندگاری، تا ۱۲ ساعت',
    items: ['عود', 'وانیل', 'چوب صندل', 'مشک'],
    icon: Flame,
    gradient: 'from-amber-500/90 to-purple-700/90',
    glow: 'bg-amber-300/30',
  },
];

const PerfumeScentJourney: React.FC = () => {
  return (
    <section className="relative my-10 overflow-hidden rounded-3xl border border-purple-100 bg-gradient-to-br from-purple-950 via-purple-900 to-fuchsia-900 p-6 md:p-10 text-white">
      {/* wafting scent particles */}
      {[...Array(8)].map((_, i) => (
        <span
          key={i}
          className="pointer-events-none absolute bottom-6 h-2 w-2 rounded-full bg-white/40 blur-[2px] animate-waft"
          style={{ right: `${8 + i * 11}%`, animationDelay: `${i * 0.55}s` }}
        />
      ))}

      <div className="relative text-center mb-8 animate-fade-up">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          هرم رایحه
        </span>
        <h2 className="mt-3 text-xl md:text-3xl font-extrabold">سفر بویایی خود را انتخاب کنید</h2>
        <p className="mt-2 text-xs md:text-sm text-purple-100/80 max-w-xl mx-auto leading-6">
          هر عطر یک داستان سه‌پرده‌ای است؛ از درخشش اولیه تا امضای ماندگار روی پوست شما.
        </p>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
        {notes.map((note, idx) => {
          const Icon = note.icon;
          return (
            <div
              key={note.title}
              className="group relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:bg-white/15 animate-fade-up"
              style={{ animationDelay: `${idx * 120}ms` }}
            >
              <div className={`absolute -top-10 -left-10 h-28 w-28 rounded-full blur-3xl ${note.glow}`} />
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-white/10 to-transparent group-hover:animate-shimmer" />
              <div className={`relative mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${note.gradient} shadow-lg animate-float-slow`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="relative text-base font-extrabold">{note.title}</h3>
              <p className="relative mt-1 text-[11px] text-white/70">{note.subtitle}</p>
              <div className="relative mt-4 flex flex-wrap gap-1.5">
                {note.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90 ring-1 ring-white/15 transition-transform duration-300 hover:scale-105"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PerfumeScentJourney;
