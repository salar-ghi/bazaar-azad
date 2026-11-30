import React from "react";
import { Link } from "react-router-dom";
import { Award, ChevronLeft, Coffee, Flame, ShieldCheck } from "lucide-react";
import coffeeBanner from "@/assets/coffee-category-banner.jpg";

interface CoffeeHeaderProps {
  totalCount?: number;
}

const CoffeeHeader: React.FC<CoffeeHeaderProps> = ({ totalCount }) => {
  return (
    <section
      dir="rtl"
      className="py-3 md:py-5"
      aria-labelledby="coffee-category-title"
    >
      <div className="container mx-auto px-3 md:px-4">
        <div className="relative isolate min-h-[172px] sm:min-h-[212px] lg:min-h-[256px] overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-200/30 shadow-[0_22px_50px_-24px_rgba(120,53,15,0.5)]">
          {/* Static curated roastery banner artwork */}
          <img
            src={coffeeBanner}
            alt="دستگاه اسپرسوساز و دانه‌های قهوه"
            width={1920}
            height={640}
            className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
          />

          <div className="absolute inset-0 bg-gradient-to-l from-[#1f1209]/92 via-[#331b0d]/70 to-[#1f1209]/25 sm:to-transparent" />
          <div className="pointer-events-none absolute -top-20 right-16 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl" />

          <div className="relative flex h-full min-h-[172px] sm:min-h-[212px] lg:min-h-[256px] flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 lg:px-10 lg:py-8 text-white">
            <nav className="flex items-center gap-1.5 text-[11px] sm:text-xs text-amber-200/80">
              <Link to="/" className="transition-colors hover:text-white">
                خانه
              </Link>
              <ChevronLeft className="h-3.5 w-3.5 text-amber-300/60" />
              <span className="font-semibold text-amber-200">قهوه و تجهیزات کافی</span>
            </nav>

            <div className="my-2 max-w-xl space-y-1.5 sm:space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-white/10 px-3 py-0.5 sm:py-1 text-[10.5px] sm:text-xs font-semibold text-amber-100 backdrop-blur-md">
                <Coffee className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-300" />
                <span>تخصصی، تازه‌برشت و اصیل</span>
              </div>

              <h1
                id="coffee-category-title"
                className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-white"
              >
                قهوه و{" "}
                <span className="bg-gradient-to-l from-amber-200 via-orange-200 to-yellow-100 bg-clip-text text-transparent">
                  تجهیزات باریستا
                </span>
              </h1>

              <p className="max-w-md text-xs sm:text-sm leading-5 sm:leading-6 text-amber-100/90">
                از دانه‌های عربیکای تازه‌برشت و اسپرسو تا دستگاه‌های حرفه‌ای و ابزارهای
                دم‌آوری دقیق
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                رست تازه هفتگی
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md">
                <Award className="h-3.5 w-3.5 text-orange-300" />
                برندهای برتر ایتالیا و جهان
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                گارانتی تجهیزات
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

export default CoffeeHeader;
