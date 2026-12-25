import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import InfoPageLayout from "@/components/layout/InfoPageLayout";
import SEO from "@/components/seo/SEO";
import { pageSeo } from "@/lib/seo-config";

const PrivacyPage: React.FC = () => {
  return (
    <>
      <SEO {...pageSeo.privacy} />
      <InfoPageLayout
        breadcrumbLabel="حریم خصوصی"
        badge="حفاظت از اطلاعات"
        title="سیاست حریم خصوصی بازار آزاد (bazarAzad)"
        subtitle="ما به حریم خصوصی کاربران خود احترام می‌گذاریم و متعهد به حفاظت شفاف و مسئولانه از اطلاعات شخصی شما هستیم."
        icon={<Lock className="h-6 w-6" />}
        updatedAt="۱۴۰۵"
      >
        <div className="space-y-7 text-xs sm:text-sm leading-7 text-slate-700">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۱. چه اطلاعاتی جمع‌آوری می‌شود؟
            </h2>
            <p>
              برای ثبت، پردازش و ارسال دقیق سفارش‌ها، تنها اطلاعات ضروری زیر از شما دریافت می‌شود:
            </p>
            <ul className="list-disc pr-5 space-y-1.5 text-slate-700">
              <li>نام و نام خانوادگی برای صدور فاکتور و تحویل مرسوله</li>
              <li>شماره تلفن همراه و در صورت نیاز ایمیل جهت احراز هویت و اطلاع‌رسانی وضعیت سفارش</li>
              <li>استان، شهر، نشانی پستی دقیق و کد پستی برای ارسال کالا</li>
              <li>سوابق سفارش‌ها، علاقه‌مندی‌ها و دیدگاه‌های ثبت‌شده در حساب کاربری</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۲. امنیت پرداخت و اطلاعات بانکی
            </h2>
            <p>
              تمامی پرداخت‌های آنلاین از طریق درگاه‌های بانکی معتبر و رمزنگاری‌شده (پروتکل امن HTTPS) انجام می‌شود. بازار آزاد هیچ‌گاه شماره کارت، رمز دوم (پویا)، CVV2 یا تاریخ انقضای کارت بانکی شما را ذخیره نمی‌کند و فرآیند تراکنش مستقیماً روی بستر امن شبکه شاپرک صورت می‌پذیرد.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۳. استفاده از کوکی‌ها و نشست کاربری
            </h2>
            <p>
              وب‌سایت از کوکی‌ها و حافظه محلی مرورگر (مانند شناسه نشست ناشناس اول‌شخص و شهر انتخاب‌شده) صرفاً برای حفظ سبد خرید، انتقال سبد خرید مهمان پس از ورود به حساب کاربری، نمایش سریع‌تر صفحات و بهبود تجربه کاربری استفاده می‌کند. ما اطلاعات حساس بانکی یا اثر انگشت سنگین سخت‌افزاری جمع‌آوری نمی‌کنیم.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۴. حفاظت از داده‌ها و عدم فروش به اشخاص ثالث
            </h2>
            <p>
              اطلاعات شخصی کاربران نزد بازار آزاد محفوظ است و به‌هیچ‌وجه به اشخاص یا شرکت‌های تبلیغاتی فروخته یا اجاره داده نمی‌شود. تنها بخشی از اطلاعات که برای تحویل سفارش ضروری است (نام گیرنده، شماره تماس و نشانی) در اختیار شرکت حمل‌ونقل منتخب (پست یا تیپاکس) قرار می‌گیرد. همچنین در صورت درخواست رسمی مراجع قانونی ذی‌صلاح، ارائه اطلاعات طبق مقررات انجام خواهد شد.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              ۵. حقوق کاربران برای ویرایش یا حذف اطلاعات
            </h2>
            <p>
              شما در هر زمان می‌توانید از طریق صفحه پروفایل کاربری، اطلاعات تماس و نشانی‌های ذخیره‌شده خود را مشاهده یا ویرایش کنید. برای درخواست حذف کامل حساب کاربری و اطلاعات مرتبط (به جز سوابقی که نگهداری آن‌ها بر اساس قوانین مالیاتی الزامی است)، می‌توانید از طریق صفحه{" "}
              <Link to="/contact" className="font-semibold text-primary hover:underline">
                تماس با ما
              </Link>{" "}
              با پشتیبانی در ارتباط باشید.
            </p>
          </section>
        </div>
      </InfoPageLayout>
    </>
  );
};

export default PrivacyPage;
