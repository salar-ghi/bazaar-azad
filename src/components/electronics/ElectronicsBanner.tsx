import React from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  Headphones,
  Laptop,
  ShieldCheck,
  Smartphone,
  Truck,
  Watch,
  Zap,
} from "lucide-react";

interface ElectronicsBannerProps {
  onSelectSubCategory?: (categoryId: string) => void;
  totalCount?: number;
}

const SHOWCASE_TILES = [
  {
    id: "mobile",
    title: "گوشی موبایل",
    sub: "آیفون، سامسونگ، شیائومی",
    icon: Smartphone,
    gradient: "from-cyan-400 to-blue-500",
    glow: "group-hover:border-cyan-400/40",
  },
  {
    id: "laptop",
    title: "لپ‌تاپ و اولترابوک",
    sub: "مک‌بوک، ایسوس، لنوو",
    icon: Laptop,
    gradient: "from-indigo-400 to-violet-500",
    glow: "group-hover:border-indigo-400/40",
  },
  {
    id: "smartwatch",
    title: "ساعت هوشمند",
    sub: "اپل واچ، گلکسی واچ",
    icon: Watch,
    gradient: "from-fuchsia-400 to-pink-500",
    glow: "group-hover:border-fuchsia-400/40",
  },
  {
    id: "headphone",
    title: "هدفون و صدا",
    sub: "ایرپاد، سونی، بوز",
    icon: Headphones,
    gradient: "from-emerald-400 to-teal-500",
    glow: "group-hover:border-emerald-400/40",
  },
];

const ElectronicsBanner: React.FC<ElectronicsBannerProps> = ({
  onSelectSubCategory,
  totalCount,
}) => {
  return (
    <section
      dir="rtl"
      aria-labelledby="electronics-hero-title"
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-bl from-[#080d1a] via-[#0e172a] to-[#131d36] border border-white/10 shadow-[0_24px_60px_-28px_rgba(8,13,26,0.75)]"
    >
      {/* Subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.18) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* Restrained ambient lighting */}
      <div className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full bg-cyan-500/20 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-indigo-500/20 blur-[90px]" />

      <div className="relative px-4 py-5 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
        {/* Breadcrumb */}
        <nav className="mb-3 flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400">
          <Link to="/" className="transition-colors hover:text-white">
            خانه
          </Link>
          <ChevronLeft className="h-3.5 w-3.5 text-slate-500" />
          <span className="font-semibold text-cyan-300">کالای دیجیتال و الکترونیک</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          {/* Copy & Trust Signals */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] sm:text-xs font-semibold text-cyan-200 backdrop-blur-md">
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              <span>نسل جدید تکنولوژی با گارانتی معتبر</span>
            </div>

            <h1
              id="electronics-hero-title"
              className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-[1.2]"
            >
              دنیای{" "}
              <span className="bg-gradient-to-l from-cyan-300 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                الکترونیک و دیجیتال
              </span>
            </h1>

            <p className="max-w-lg text-xs sm:text-sm lg:text-[15px] leading-6 sm:leading-7 text-slate-300/90">
              جدیدترین گوشی‌های پرچمدار، لپ‌تاپ‌های حرفه‌ای و گجت‌های هوشمند با تضمین
              اصالت، رجیستری قانونی و ارسال اکسپرس
            </p>

            {/* Compact Responsive Trust / Metrics Strip */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-slate-100 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                تضمین اصالت و گارانتی
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-slate-100 backdrop-blur-sm">
                <Truck className="h-3.5 w-3.5 text-cyan-300" />
                ارسال سریع و ایمن
              </span>
              {typeof totalCount === "number" && totalCount > 0 && (
                <span className="inline-flex items-center rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-cyan-200 tabular-nums">
                  {totalCount.toLocaleString("fa-IR")} کالای آماده ارسال
                </span>
              )}
            </div>
          </div>

          {/* Showcase Bento — Horizontal compact scroll on Mobile, crisp 2x2 Bento on Desktop */}
          <div className="lg:col-span-6">
            <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:pb-0">
              {SHOWCASE_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => onSelectSubCategory?.(tile.id)}
                    className={`group flex shrink-0 w-[168px] sm:w-auto items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 sm:p-4 text-right backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/[0.11] ${tile.glow}`}
                  >
                    <div
                      className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tile.gradient} text-white shadow-lg transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs sm:text-sm font-extrabold text-white">
                        {tile.title}
                      </p>
                      <p className="mt-0.5 truncate text-[10.5px] sm:text-xs text-slate-400">
                        {tile.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ElectronicsBanner;
