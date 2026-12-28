import React from "react";
import { FileText } from "lucide-react";
import InfoPageLayout from "@/components/layout/InfoPageLayout";
import SEO from "@/components/seo/SEO";
import { pageSeo } from "@/lib/seo-config";
import { FREE_SHIPPING_THRESHOLD_TOMAN, SHIPPING_OPTIONS } from "@/lib/shipping";

const standardOption = SHIPPING_OPTIONS.find((o) => o.id === "standard") ?? SHIPPING_OPTIONS[0];
const tipaxOption = SHIPPING_OPTIONS.find((o) => o.id === "tipax") ?? SHIPPING_OPTIONS[1];

const TermsPage: React.FC = () => {
  return (
    <>
      <SEO {...pageSeo.terms} />
      <InfoPageLayout
        breadcrumbLabel="قوانین و مقررات"
        badge="شرایط استفاده"
        title="قوانین و مقررات بازار آزاد (bazarAzad)"
        subtitle="ثبت سفارش و استفاده از خدمات فروشگاه اینترنتی بازار آزاد به منزله آگاهی و پذیرش کامل شرایط و ضوابط زیر است."
        icon={<FileText className="h-6 w-6" />}
        updatedAt="۱۴۰۵"
      >
        <div className="space-y-7 text-xs sm:text-sm leading-7 text-slate-700">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۱. ثبت‌نام و حساب کاربری
            </h2>
            <p>
              کاربران برای ثبت سفارش و پیگیری خریدها موظف هستند اطلاعات صحیح، کامل و به‌روز خود (شامل نام و نام خانوادگی، شماره تلفن همراه و نشانی دقیق پستی) را در حساب کاربری وارد کنند. حفظ محرمانگی اطلاعات ورود به حساب بر عهده کاربر است و تمامی سفارش‌های ثبت‌شده از طریق حساب کاربری معتبر تلقی می‌شوند.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۲. قیمت‌گذاری، موجودی و تایید سفارش
            </h2>
            <p>
              تمامی قیمت‌ها در وب‌سایت به تومان درج شده و بر اساس موجودی لحظه‌ای فروشگاه‌های حضوری و آنلاین به‌روزرسانی می‌شوند. پس از پرداخت موفق، کد پیگیری سفارش صادر شده و سفارش وارد صف پردازش و بسته‌بندی می‌شود. در موارد نادر بروز خطای سیستمی در قیمت‌گذاری یا اتمام ناگهانی موجودی پیش از ارسال، بازار آزاد مجاز است با اطلاع‌رسانی قبلی سفارش را لغو و مبلغ پرداختی را به‌طور کامل به حساب خریدار بازگرداند.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              ۳. روش‌ها، هزینه و زمان ارسال
            </h2>
            <p>
              سفارش‌ها به سراسر ایران با یکی از دو روش زیر ارسال می‌شوند و پس از تحویل به شرکت حمل‌ونقل، کد رهگیری مرسوله در اختیار مشتری قرار می‌گیرد:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                <p className="font-bold text-slate-900">{standardOption.title}</p>
                <p className="text-xs text-slate-600">
                  هزینه ارسال: <strong>{standardOption.price.toLocaleString("fa-IR")} تومان</strong>
                </p>
                <p className="text-xs text-slate-600">زمان تحویل: {standardOption.etaDays}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                <p className="font-bold text-slate-900">{tipaxOption.title}</p>
                <p className="text-xs text-slate-600">
                  هزینه ارسال:{" "}
                  <strong>
                    {tipaxOption.isFreightCollect
                      ? `${tipaxOption.priceLabel || "پس کرایه"} (پرداخت هنگام تحویل)`
                      : `${tipaxOption.price.toLocaleString("fa-IR")} تومان`}
                  </strong>
                </p>
                <p className="text-xs text-slate-600">زمان تحویل: {tipaxOption.etaDays}</p>
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-emerald-900 text-xs sm:text-sm">
              <strong>ارسال رایگان:</strong> برای سفارش‌هایی که مبلغ نهایی سبد خرید (پس از کسر تخفیف‌ها) برابر یا بیشتر از{" "}
              <strong>{FREE_SHIPPING_THRESHOLD_TOMAN.toLocaleString("fa-IR")} تومان</strong> باشد، هزینه ارسال پستی به‌صورت خودکار <strong>۰ تومان</strong> محاسبه می‌شود.
            </div>
            <p className="text-xs text-slate-600">
              بازه تحویل ۳ تا ۷ روز کاری شامل روزهای تعطیل رسمی نیست و ممکن است در شهرهای دورافتاده یا شرایط خاص حمل‌ونقل اندکی تغییر کند.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۴. لغو سفارش و شرایط مرجوعی
            </h2>
            <p>
              درخواست لغو سفارش تنها تا پیش از تحویل مرسوله به شرکت پست یا تیپاکس امکان‌پذیر است و مبلغ پرداخت‌شده پس از بررسی مالی به حساب مبدا بازگردانده می‌شود. همچنین در صورت وجود مغایرت فنی، آسیب‌دیدگی ظاهری هنگام حمل یا ایراد اولیه کالا، مشتری باید حداکثر ظرف ۴۸ ساعت پس از تحویل با پشتیبانی تماس گرفته و مستندات (تصویر کالا و بسته‌بندی) را ارائه دهد.
            </p>
            <p>
              بازگرداندن کالا مستلزم حفظ بسته‌بندی اصلی، پلمپ کارخانه‌ای، فاکتور و تمام اقلام همراه است. کالاهای بهداشتی، مصرفی یا اقلامی که پلمپ آن‌ها باز شده است تنها در صورت اثبات ایراد کارخانه‌ای قابل بررسی خواهند بود.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۵. تضمین اصالت کالا و گارانتی
            </h2>
            <p>
              بازار آزاد اصالت فیزیکی تمام کالاهای عرضه‌شده در وب‌سایت را تضمین می‌کند. در محصولاتی که دارای گارانتی رسمی یا شرکتی هستند، مدت و شرایط گارانتی در صفحه محصول درج شده و خدمات پس از فروش مطابق ضوابط شرکت گارانتی‌کننده ارائه می‌شود.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۶. قوانین ثبت دیدگاه کاربران
            </h2>
            <p>
              ثبت دیدگاه و امتیاز درباره محصولات پس از بررسی و تایید مدیر در صفحه محصول نمایش داده می‌شود. کاربران موظف‌اند دیدگاه‌های خود را با لحن محترمانه و مرتبط با تجربه استفاده از کالا بنویسند. نظرات حاوی محتوای توهین‌آمیز، تبلیغات سایر فروشندگان، اطلاعات شخصی یا مطالب خلاف قوانین کشور تایید و منتشر نخواهند شد.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۷. تغییرات در قوانین و مقررات
            </h2>
            <p>
              بازار آزاد ممکن است در راستای بهبود خدمات و انطباق با مقررات جاری، این قوانین را به‌روزرسانی کند. نسخه جدید از طریق همین صفحه منتشر شده و ادامه استفاده از وب‌سایت به منزله پذیرش تغییرات اعمال‌شده است.
            </p>
          </section>
        </div>
      </InfoPageLayout>
    </>
  );
};

export default TermsPage;
