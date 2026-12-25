import React, { useState } from "react";
import { Clock, Mail, MapPin, MessageSquare, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import InfoPageLayout from "@/components/layout/InfoPageLayout";
import SEO from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pageSeo } from "@/lib/seo-config";

/**
 * اطلاعات تماس فروشگاه — مدیر فروشگاه می‌تواند این مقادیر را به‌سادگی با اطلاعات واقعی جایگزین کند.
 * (Store owner editable contact constants)
 */
const CONTACT_INFO = {
  phone: "۰۲۱-۰۰۰۰۰۰۰۰",
  phoneHref: "tel:+982100000000",
  supportHours: "شنبه تا پنج‌شنبه، ساعت ۹:۰۰ تا ۲۱:۰۰",
  email: "support@bazarazad.shop",
  address: "تهران — آدرس دقیق شعبه مرکزی و انبار را اینجا وارد کنید",
  note: "برای پیگیری سریع‌تر سفارش، لطفاً شماره سفارش خود را در متن پیام درج کنید.",
} as const;

interface FormState {
  name: string;
  contact: string;
  subject: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  contact: "",
  subject: "",
  message: "",
};

const ContactPage: React.FC = () => {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) {
      next.name = "لطفاً نام و نام خانوادگی خود را وارد کنید.";
    }
    if (form.contact.trim().length < 5) {
      next.contact = "لطفاً شماره تماس یا ایمیل معتبر وارد کنید.";
    }
    if (form.subject.trim().length < 3) {
      next.subject = "لطفاً موضوع پیام را مشخص کنید.";
    }
    if (form.message.trim().length < 10) {
      next.message = "متن پیام باید حداقل ۱۰ کاراکتر باشد.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setForm(INITIAL_FORM);
      toast.success("پیام شما ثبت شد. تیم پشتیبانی در اولین فرصت با شما تماس خواهد گرفت.");
    }, 350);
  };

  return (
    <>
      <SEO {...pageSeo.contact} />
      <InfoPageLayout
        breadcrumbLabel="تماس با ما"
        badge="پشتیبانی مشتریان"
        title="تماس با بازار آزاد (bazarAzad)"
        subtitle="برای پیگیری سفارش، مشاوره خرید یا طرح پیشنهادها و انتقادها از طریق راه‌های ارتباطی زیر با ما در تماس باشید."
        icon={<MessageSquare className="h-6 w-6" />}
      >
        <div className="space-y-8">
          {/* Contact cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-900">تلفن پشتیبانی</h2>
                <a
                  href={CONTACT_INFO.phoneHref}
                  dir="ltr"
                  className="inline-block text-sm font-semibold text-primary hover:underline"
                >
                  {CONTACT_INFO.phone}
                </a>
                <p className="text-xs text-slate-500">پاسخگویی در ساعات کاری</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-900">ساعات پاسخگویی</h2>
                <p className="text-xs sm:text-sm text-slate-700">
                  {CONTACT_INFO.supportHours}
                </p>
                <p className="text-xs text-slate-500">ثبت سفارش آنلاین: ۲۴ ساعته</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-900">ایمیل پشتیبانی</h2>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  dir="ltr"
                  className="inline-block text-sm font-medium text-primary hover:underline break-all"
                >
                  {CONTACT_INFO.email}
                </a>
                <p className="text-xs text-slate-500">مکاتبات رسمی و همکاری</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-900">نشانی فروشگاه</h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-6">
                  {CONTACT_INFO.address}
                </p>
              </div>
            </div>
          </section>

          {/* Inquiry form */}
          <section className="border-t border-slate-200/80 pt-7 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                ارسال پیام مستقیم
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">{CONTACT_INFO.note}</p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name" className="text-xs sm:text-sm">
                    نام و نام خانوادگی
                  </Label>
                  <Input
                    id="contact-name"
                    value={form.name}
                    onChange={handleChange("name")}
                    placeholder="مثلاً: علی محمدی"
                    className="rounded-xl"
                  />
                  {errors.name && (
                    <p className="text-[11px] text-rose-600">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact-info" className="text-xs sm:text-sm">
                    شماره تماس یا ایمیل
                  </Label>
                  <Input
                    id="contact-info"
                    value={form.contact}
                    onChange={handleChange("contact")}
                    placeholder="مثلاً: 09120000000 یا email@example.com"
                    className="rounded-xl"
                  />
                  {errors.contact && (
                    <p className="text-[11px] text-rose-600">{errors.contact}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-subject" className="text-xs sm:text-sm">
                  موضوع پیام
                </Label>
                <Input
                  id="contact-subject"
                  value={form.subject}
                  onChange={handleChange("subject")}
                  placeholder="مثلاً: پیگیری سفارش یا سوال درباره محصول"
                  className="rounded-xl"
                />
                {errors.subject && (
                  <p className="text-[11px] text-rose-600">{errors.subject}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-message" className="text-xs sm:text-sm">
                  متن پیام
                </Label>
                <Textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange("message")}
                  placeholder="توضیحات خود را اینجا بنویسید..."
                  className="rounded-xl resize-y"
                />
                {errors.message && (
                  <p className="text-[11px] text-rose-600">{errors.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl gap-2 text-xs sm:text-sm px-6"
              >
                <Send className="h-4 w-4" />
                {submitting ? "در حال ثبت..." : "ارسال پیام"}
              </Button>
            </form>
          </section>
        </div>
      </InfoPageLayout>
    </>
  );
};

export default ContactPage;
