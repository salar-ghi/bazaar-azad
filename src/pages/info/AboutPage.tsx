import React from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  ChevronLeft,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import InfoPageLayout from "@/components/layout/InfoPageLayout";
import SEO from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { pageSeo } from "@/lib/seo-config";
import { FREE_SHIPPING_THRESHOLD_TOMAN } from "@/lib/shipping";

const HIGHLIGHTS = [
  {
    icon: Store,
    title: "مدل ترکیبی آنلاین و حضوری",
    desc: "فروش هم‌زمان از طریق فروشگاه اینترنتی و شعب حضوری برای اطمینان از موجودی واقعی، پشتیبانی نزدیک‌تر و خریدی شفاف.",
  },
  {
    icon: ShieldCheck,
    title: "ضمانت اصالت و سلامت کالا",
    desc: "تمامی محصولات پیش از ارسال بررسی فنی و ظاهری می‌شوند و با تضمین اصالت فیزیکی و بسته‌بندی ایمن به دست شما می‌رسند.",
  },
  {
    icon: Tag,
    title: "قیمت‌گذاری مستقیم و منصفانه",
    desc: "حذف واسطه‌های غیرضروری و عرضه مستقیم کالا به قیمت رقابتی همراه با نمایش شفاف تخفیف‌ها و هزینه‌های ارسال.",
  },
  {
    icon: Truck,
    title: "ارسال سراسری به تمام ایران",
    desc: `ارسال سفارش‌ها از طریق پست و تیپاکس (پس کرایه) در بازه ۳ تا ۷ روز کاری، همراه با ارسال رایگان پستی برای خریدهای بالای ${FREE_SHIPPING_THRESHOLD_TOMAN.toLocaleString("fa-IR")} تومان.`,
  },
];

const AboutPage: React.FC = () => {
  return (
    <>
      <SEO {...pageSeo.about} />
      <InfoPageLayout
        breadcrumbLabel="درباره ما"
        badge="داستان بازار آزاد"
        title="درباره بازار آزاد (bazarAzad)"
        subtitle="پلتفرم جامع خرید آنلاین و حضوری با تمرکز بر اصالت کالا، قیمت‌گذاری شفاف، تجربه خرید روان و ارسال سریع به سراسر ایران."
        icon={<Building2 className="h-6 w-6" />}
      >
        <div className="space-y-8 text-sm leading-7 text-slate-700">
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              ما چه کسانی هستیم؟
            </h2>
            <p>
              <strong>بازار آزاد (bazarAzad)</strong> با هدف ساده‌سازی خرید مطمئن و دسترسی عادلانه به کالاهای باکیفیت راه‌اندازی شده است. مدل فروش ما بر پایه پیوند هم‌زمان فروشگاه‌های حضوری چندشعبه‌ای و پلتفرم فروش اینترنتی شکل گرفته است تا مشتریان چه به‌صورت حضوری و چه از طریق وب‌سایت، با موجودی واقعی، قیمت‌های به‌روز و خدمات پشتیبانی یکپارچه روبه‌رو شوند.
            </p>
            <p>
              باور ما این است که خرید اینترنتی نباید با نگرانی درباره اصالت کالا، هزینه‌های پنهان یا تاخیرهای بی‌دلیل همراه باشد. به همین دلیل از مرحله انتخاب محصول و مقایسه مشخصات تا ثبت سفارش، بسته‌بندی ایمن و تحویل در محل، هر جزئیات را با استانداردهای حرفه‌ای مدیریت می‌کنیم.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-6">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              ارزش‌ها و تعهدات ما
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                <span>
                  <strong>شفافیت کامل اطلاعات:</strong> نمایش دقیق مشخصات فنی، وضعیت موجودی، قیمت نهایی و شرایط ارسال پیش از پرداخت.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                <span>
                  <strong>تامین معتبر و کنترل کیفیت:</strong> عرضه مستقیم کالاهای اصل و تاییدشده همراه با بسته‌بندی استاندارد و ایمن.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                <span>
                  <strong>پشتیبانی مسئولانه:</strong> همراهی با مشتریان پیش از خرید، در زمان پردازش سفارش و پس از تحویل کالا.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                <span>
                  <strong>تجربه دیجیتال مدرن:</strong> سرعت بالا، فیلترهای هوشمند بر اساس ویژگی کالا و امکان پیگیری آنلاین سفارش‌ها.
                </span>
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-primary/20 bg-gradient-to-l from-primary/5 via-sky-50/40 to-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                <span>همراهی با بازار آزاد</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                سوالی دارید یا می‌خواهید محصولات را بررسی کنید؟
              </h3>
              <p className="text-xs text-slate-600">
                تیم پشتیبانی ما آماده پاسخگویی به پرسش‌های شماست.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button asChild size="sm" className="rounded-xl text-xs gap-1">
                <Link to="/category/all">
                  مشاهده محصولات
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-xl text-xs">
                <Link to="/contact">تماس با ما</Link>
              </Button>
            </div>
          </section>
        </div>
      </InfoPageLayout>
    </>
  );
};

export default AboutPage;
