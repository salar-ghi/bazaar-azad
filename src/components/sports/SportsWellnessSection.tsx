import React from 'react';
import { Button } from '@/components/ui/button';
import { HeartPulse, Flame, Moon, Droplets, Activity, Trophy, Timer, Sparkles } from 'lucide-react';

const pillars = [
  {
    title: 'تمرین هوشمند',
    desc: 'برنامه‌های ۴ هفته‌ای با تجهیزات پیشنهادی',
    metric: '۴ هفته',
    icon: Activity,
    gradient: 'from-cyan-500/90 to-blue-600/90',
    progress: 78,
  },
  {
    title: 'چربی‌سوزی',
    desc: 'کاردیو و HIIT برای بازه‌های کوتاه پرشدت',
    metric: '۲۰ دقیقه',
    icon: Flame,
    gradient: 'from-orange-500/90 to-red-600/90',
    progress: 64,
  },
  {
    title: 'سلامت قلب',
    desc: 'پایش ضربان و اکسیژن خون با گجت‌های ورزشی',
    metric: '۲۴ ساعت',
    icon: HeartPulse,
    gradient: 'from-rose-500/90 to-pink-600/90',
    progress: 88,
  },
  {
    title: 'ریکاوری و خواب',
    desc: 'فوم رول، مت یوگا و کشش برای بازیابی عضلات',
    metric: '۱۰ دقیقه',
    icon: Moon,
    gradient: 'from-indigo-500/90 to-purple-600/90',
    progress: 52,
  },
];

const SportsWellnessSection: React.FC = () => (
  <section className="my-10 space-y-6">
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-cyan-950 to-blue-950 p-6 md:p-10 text-white">
      {[...Array(5)].map((_, i) => (
        <span
          key={i}
          className="pointer-events-none absolute bottom-8 h-2 w-2 rounded-full bg-cyan-300/40 blur-[2px] animate-waft"
          style={{ right: `${14 + i * 17}%`, animationDelay: `${i * 0.6}s` }}
        />
      ))}
      <div className="relative text-center mb-8 animate-fade-up">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          سلامتی و تناسب اندام
        </span>
        <h2 className="mt-3 text-xl md:text-3xl font-extrabold">هدفت را بگو، تجهیزاتش را می‌چینیم</h2>
        <p className="mt-2 text-xs md:text-sm text-cyan-100/80 max-w-xl mx-auto leading-6">
          از تمرین قدرتی تا ریکاوری و تغذیه ورزشی؛ یک مسیر کامل برای بدنی سالم‌تر.
        </p>
      </div>

      <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pillars.map((p, idx) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="group relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:bg-white/15 animate-fade-up"
              style={{ animationDelay: `${idx * 110}ms` }}
            >
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-l from-transparent via-white/10 to-transparent group-hover:animate-shimmer" />
              <div className={`relative mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${p.gradient} shadow-lg animate-float-slow`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="relative text-sm md:text-base font-extrabold">{p.title}</h3>
              <p className="relative mt-1 text-[11px] text-white/70 leading-5">{p.desc}</p>
              <p className="relative mt-3 inline-flex items-center gap-1 text-[10px] text-cyan-200">
                <Timer className="h-3 w-3" />
                {p.metric}
              </p>
              <div className="relative mt-3 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-l from-cyan-300 to-blue-500" style={{ width: `${p.progress}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-l from-cyan-700 via-blue-700 to-indigo-700 p-6 md:p-8 text-white animate-fade-up">
        <div className="pointer-events-none absolute -bottom-20 left-0 h-52 w-52 rounded-full bg-cyan-300/25 blur-3xl animate-float-slow" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-md">
          <Trophy className="h-3.5 w-3.5 text-amber-300" />
          چالش ۳۰ روزه
        </span>
        <h3 className="mt-3 text-lg md:text-2xl font-extrabold leading-8">۳۰ روز تمرین، تا ۳۵٪ تخفیف روی پک‌های ورزشی</h3>
        <p className="mt-2 text-xs md:text-sm text-white/85 leading-6">ثبت‌نام کن، برنامه تمرینی و لیست خرید اختصاصی‌ات را دریافت کن.</p>
        <Button className="mt-4 bg-white text-blue-800 hover:bg-blue-50 font-extrabold rounded-xl">شروع چالش</Button>
      </div>

      <div className="rounded-3xl border border-cyan-100 bg-white/80 backdrop-blur-xl p-6 animate-fade-up">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <Droplets className="h-5 w-5" />
        </span>
        <h3 className="mt-3 text-base font-extrabold text-cyan-950">تغذیه و مکمل ورزشی</h3>
        <p className="mt-2 text-xs text-cyan-900/70 leading-6">پروتئین، الکترولیت و شیکر؛ همراه با مشاوره رایگان تغذیه ورزشی.</p>
        <Button variant="outline" className="mt-4 w-full rounded-xl border-cyan-200 text-cyan-800 hover:bg-cyan-50 font-bold">
          مشاهده مکمل‌ها
        </Button>
      </div>
    </div>
  </section>
);

export default SportsWellnessSection;
