import React from "react";
import { Link } from "react-router-dom";
import { Award, ChevronLeft, ShieldCheck, Sparkles, Truck } from "lucide-react";
import perfumeBanner from "@/assets/perfume-category-banner.jpg";

interface PerfumeHeaderProps {
  totalCount?: number;
}

const PerfumeHeader: React.FC<PerfumeHeaderProps> = ({ totalCount }) => {
  return (
    <section
      dir="rtl"
      className="py-3 md:py-5"
      aria-labelledby="perfume-category-title"
    >
      <div className="container mx-auto px-3 md:px-4">
        <div className="relative isolate min-h-[172px] sm:min-h-[212px] lg:min-h-[256px] overflow-hidden rounded-2xl sm:rounded-3xl border border-purple-200/30 shadow-[0_22px_50px_-24px_rgba(76,29,149,0.55)]">
          {/* Static curated editorial banner artwork */}
          <img
            src={perfumeBanner}
            alt="بطری‌های عطر و ادکلن لوکس"
            width={1920}
            height={640}
            className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
          />

          {/* Layered luxury scrim for crisp readability on both desktop & mobile */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#1a0a28]/90 via-[#2b1042]/70 to-[#1a0a28]/25 sm:to-transparent" />
          <div className="pointer-events-none absolute -top-20 right-16 h-56 w-56 rounded-full bg-fuchsia-400/20 blur-3xl" />

          <div className="relative flex h-full min-h-[172px] sm:min-h-[212px] lg:min-h-[256px] flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 lg:px-10 lg:py-8 text-white">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-[11px] sm:text-xs text-purple-200/80">
              <Link to="/" className="transition-colors hover:text-white">
                خانه
              </Link>
              <ChevronLeft className="h-3.5 w-3.5 text-purple-300/60" />
              <span className="font-semibold text-amber-200">عطر و ادکلن</span>
            </nav>

            {/* Hero Copy */}
            <div className="my-2 max-w-xl space-y-1.5 sm:space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-white/10 px-3 py-0.5 sm:py-1 text-[10.5px] sm:text-xs font-semibold text-amber-100 backdrop-blur-md">
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-300" />
                <span>کلکسیون عطرهای اورجینال و نیش</span>
              </div>

              <h1
                id="perfume-category-title"
                className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-white"
              >
                عطر و ادکلن{" "}
                <span className="bg-gradient-to-l from-amber-200 via-pink-200 to-purple-200 bg-clip-text text-transparent">
                  اصل
                </span>
              </h1>

              <p className="max-w-md text-xs sm:text-sm leading-5 sm:leading-6 text-purple-100/90">
                رایحه‌ای به ماندگاری شخصیت شما؛ منتخبی از برترین خانه‌های عطرسازی جهان با
                تضمین اصالت و بچ‌کد معتبر
              </p>
            </div>

            {/* Trust Highlights — horizontal scroll on compact mobile, crisp pills on desktop */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                ضمانت اصالت ۱۰۰٪
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                برندهای لوکس جهانی
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md">
                <Truck className="h-3.5 w-3.5 text-pink-300" />
                بسته‌بندی ایمن و سریع
              </span>
              {typeof totalCount === "number" && totalCount > 0 && (
                <span className="hidden sm:inline-flex shrink-0 items-center rounded-xl border border-amber-200/30 bg-amber-300/15 px-2.5 py-1 text-xs font-bold text-amber-100 backdrop-blur-md tabular-nums">
                  {totalCount.toLocaleString("fa-IR")} محصول
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PerfumeHeader;
