import React from "react";
import { Link } from "react-router-dom";
import { HelpCircle, ChevronLeft } from "lucide-react";
import InfoPageLayout from "@/components/layout/InfoPageLayout";
import SEO from "@/components/seo/SEO";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { pageSeo } from "@/lib/seo-config";
import { FREE_SHIPPING_THRESHOLD_TOMAN, SHIPPING_OPTIONS } from "@/lib/shipping";

const standardOption = SHIPPING_OPTIONS.find((o) => o.id === "standard") ?? SHIPPING_OPTIONS[0];
const tipaxOption = SHIPPING_OPTIONS.find((o) => o.id === "tipax") ?? SHIPPING_OPTIONS[1];

const FAQ_ITEMS = [
  {
    id: "order",
    question: "چگونه در بازار آزاد سفارش ثبت کنم؟",
    answer:
      "محصول مورد نظر را انتخاب کرده و به سبد خرید اضافه کنید. سپس با ورود به حساب کاربری (یا ثبت‌نام سریع)، نشانی تحویل و روش ارسال را مشخص کرده و مبلغ سفارش را از طریق درگاه امن بانکی پرداخت کنید. پس از تایید پرداخت، کد پیگیری سفارش نمایش داده می‌شود.",
  },
  {
    id: "payment",
    question: "روش‌های پرداخت در سایت چگونه است و آیا امن است؟",
    answer:
      "پرداخت سفارش‌ها از طریق درگاه‌های پرداخت اینترنتی معتبر بانکی با رمزنگاری امن HTTPS انجام می‌شود. تمامی کارت‌های عضو شبکه شتاب قابل استفاده هستند و هیچ اطلاعات بانکی حساس روی سرورهای فروشگاه ذخیره نمی‌شود.",
  },
  {
    id: "shipping-cost",
    question: "هزینه ارسال چقدر است و چه زمانی رایگان می‌شود؟",
    answer: `هزینه ارسال با ${standardOption.title} برابر ${standardOption.price.toLocaleString("fa-IR")} تومان و با ${tipaxOption.title} به‌صورت ${tipaxOption.priceLabel || "پس کرایه"} (پرداخت هنگام تحویل) است. در صورتی که مبلغ نهایی سفارش شما (پس از اعمال تخفیف) برابر یا بالای ${FREE_SHIPPING_THRESHOLD_TOMAN.toLocaleString("fa-IR")} تومان باشد، ارسال پستی سفارش کاملاً رایگان (۰ تومان) محاسبه می‌شود.`,
  },
  {
    id: "delivery-time",
    question: "زمان تحویل سفارش‌ها چقدر است؟",
    answer:
      "سفارش‌ها پس از ثبت و پردازش از طریق پست یا تیپاکس ارسال می‌شوند و معمولاً بین ۳ تا ۷ روز کاری به دست مشتری می‌رسند. روزهای تعطیل رسمی جزو روزهای کاری محسوب نمی‌شوند.",
  },
  {
    id: "tracking",
    question: "چگونه وضعیت سفارش خود را پیگیری کنم؟",
    answer:
      "پس از ورود به حساب کاربری، از بخش «سفارش‌های من» در پروفایل می‌توانید وضعیت لحظه‌ای پردازش، بسته‌بندی و ارسال سفارش خود را مشاهده کنید. پس از تحویل مرسوله به پست یا تیپاکس، کد رهگیری نیز در اختیار شما قرار می‌گیرد.",
  },
  {
    id: "authenticity",
    question: "آیا اصالت کالاهای بازار آزاد تضمین می‌شود؟",
    answer:
      "بله، تمامی کالاهای عرضه‌شده در بازار آزاد با تضمین اصالت فیزیکی و سلامت ظاهری ارسال می‌شوند. برای محصولات دارای گارانتی، جزئیات مدت و شرکت گارانتی‌کننده در صفحه هر محصول مشخص شده است.",
  },
  {
    id: "reviews",
    question: "چرا دیدگاه من بلافاصله در صفحه محصول نمایش داده نمی‌شود؟",
    answer:
      "دیدگاه‌های کاربران پس از ثبت، جهت رعایت کیفیت محتوا و جلوگیری از پیام‌های تبلیغاتی یا غیرمرتبط، ابتدا توسط مدیر بررسی و پس از تایید به‌صورت عمومی در صفحه محصول منتشر می‌شوند.",
  },
  {
    id: "guest-cart",
    question: "اگر پیش از ورود کالاهایی را به سبد خرید اضافه کنم، حذف می‌شوند؟",
    answer:
      "خیر، کالاهایی که به‌عنوان کاربر مهمان به سبد خرید اضافه می‌کنید ذخیره می‌شوند و به‌محض ورود به حساب کاربری، به‌صورت خودکار با سبد خرید حساب شما ادغام خواهند شد.",
  },
];

const FaqPage: React.FC = () => {
  return (
    <>
      <SEO {...pageSeo.faq} />
      <InfoPageLayout
        breadcrumbLabel="سوالات متداول"
        badge="مرکز راهنما"
        title="سوالات متداول"
        subtitle="پاسخ پرسش‌های پرتکرار درباره ثبت سفارش، پرداخت امن، هزینه‌ها و زمان ارسال، اصالت کالا و ثبت دیدگاه‌ها."
        icon={<HelpCircle className="h-6 w-6" />}
      >
        <div className="space-y-6">
          <Accordion type="single" collapsible className="w-full divide-y divide-slate-200/80">
            {FAQ_ITEMS.map((item) => (
              <AccordionItem key={item.id} value={item.id} className="border-b-0">
                <AccordionTrigger className="text-right text-sm sm:text-base font-semibold text-slate-900 hover:no-underline hover:text-primary py-4 gap-3">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm leading-7 text-slate-600 pb-4">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                پاسخ سوال خود را پیدا نکردید؟
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                پیام خود را برای تیم پشتیبانی بازار آزاد ارسال کنید تا در سریع‌ترین زمان راهنمایی شوید.
              </p>
            </div>
            <Button asChild size="sm" className="rounded-xl text-xs gap-1 shrink-0">
              <Link to="/contact">
                ارتباط با پشتیبانی
                <ChevronLeft className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </InfoPageLayout>
    </>
  );
};

export default FaqPage;
