import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { ArrowRight, CreditCard, MapPin, Package, Check, ChevronDown, ChevronUp, User, UserPlus, Plus, Minus, Trash2, Loader2, Tag } from 'lucide-react';
import { OpenStreetMapPicker, PinnedAddressData } from '@/components/common/OpenStreetMapPicker';
import PromoCodeBox from '@/components/checkout/PromoCodeBox';
import { toImageSrc } from '@/lib/base64';
import { formatBasketErrorMessage, useBasketStore } from '@/store/basketStore';
import { useLocationStore } from '@/store/locationStore';
import { useUserStore } from '@/store/userStore';
import {
  SHIPPING_OPTIONS,
  calculateShippingCost,
} from '@/lib/shipping';
import { isSafePaymentUrl, submitOrder } from '@/lib/services/orderService';
import { computeOrderBreakdown } from '@/lib/services/promotionService';
import { trackActivity } from '@/lib/activity';
import { toast } from 'sonner';

const persianDigits = (value: string) =>
  value.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

const checkoutSchema = z.object({
  recipient: z.enum(['self', 'other']),
  firstName: z
    .string()
    .trim()
    .min(2, 'نام باید حداقل ۲ حرف باشد.')
    .max(50, 'نام نباید بیشتر از ۵۰ حرف باشد.'),
  lastName: z
    .string()
    .trim()
    .min(2, 'نام خانوادگی باید حداقل ۲ حرف باشد.')
    .max(50, 'نام خانوادگی نباید بیشتر از ۵۰ حرف باشد.'),
  phone: z
    .string()
    .trim()
    .transform(persianDigits)
    .refine((v) => /^09\d{9}$/.test(v), 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.'),
  email: z
    .string()
    .trim()
    .max(255, 'ایمیل نباید بیشتر از ۲۵۵ کاراکتر باشد.')
    .refine((v) => v === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'ایمیل وارد شده معتبر نیست.')
    .optional()
    .or(z.literal('')),
  province: z
    .string()
    .trim()
    .min(2, 'نام استان را وارد کنید.')
    .max(50, 'نام استان نباید بیشتر از ۵۰ حرف باشد.'),
  city: z
    .string()
    .trim()
    .min(2, 'نام شهر را وارد کنید.')
    .max(50, 'نام شهر نباید بیشتر از ۵۰ حرف باشد.'),
  postalCode: z
    .string()
    .trim()
    .transform(persianDigits)
    .refine((v) => /^\d{10}$/.test(v), 'کد پستی باید دقیقاً ۱۰ رقم باشد.'),
  address: z
    .string()
    .trim()
    .min(10, 'آدرس باید حداقل ۱۰ حرف باشد.')
    .max(300, 'آدرس نباید بیشتر از ۳۰۰ حرف باشد.'),
  orderNote: z.string().trim().max(500, 'توضیحات نباید بیشتر از ۵۰۰ حرف باشد.').optional().or(z.literal('')),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const basketItems = useBasketStore((state) => state.items);
  const appliedPromoCode = useBasketStore((state) => state.appliedPromoCode);
  const promoDiscountAmount = useBasketStore((state) => state.promoDiscountAmount);
  const promoEligibleLines = useBasketStore((state) => state.promoEligibleLines);
  const promoTaxAmount = useBasketStore((state) => state.promoTaxAmount);
  const promoVatRate = useBasketStore((state) => state.promoVatRate);
  const hydrateBasket = useBasketStore((state) => state.hydrateBasket);
  const updateQuantity = useBasketStore((state) => state.updateQuantity);
  const removeItem = useBasketStore((state) => state.removeItem);
  const clearBasket = useBasketStore((state) => state.clearBasket);
  const clearLocalBasket = useBasketStore((state) => state.clearLocalBasket);
  const user = useUserStore((state) => state.user);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const addSavedAddress = useUserStore((state) => state.addAddress);
  const selectedProvince = useLocationStore((state) => state.province);
  const selectedCity = useLocationStore((state) => state.city);

  // Sync basket with backend on mount so cached items always use the latest PricingStrategy prices before checkout.
  useEffect(() => {
    void hydrateBasket(isAuthenticated ? user?.id : null);
  }, [hydrateBasket, isAuthenticated, user?.id]);

  const checkoutChoicesRef = useRef({ shippingMethod, paymentMethod });
  checkoutChoicesRef.current = { shippingMethod, paymentMethod };

  // Track checkout funnel step progression (for drop-off analysis).
  useEffect(() => {
    const basketState = useBasketStore.getState();
    const stepNames: Record<number, string> = {
      1: 'recipient_address',
      2: 'shipping_method',
      3: 'payment_review',
    };
    trackActivity({
      eventType: 'checkout_step',
      entityType: 'checkout',
      entityId: String(step),
      value: basketState.getTotalPrice(),
      quantity: basketState.getItemsCount(),
      dedupeKey: `checkout_step:${step}`,
      metadata: {
        step,
        stepName: stepNames[step] ?? String(step),
        shippingMethod: checkoutChoicesRef.current.shippingMethod,
        paymentMethod: checkoutChoicesRef.current.paymentMethod,
      },
    });
  }, [step]);

  const savedAddresses = user?.addresses ?? [];
  const defaultSavedAddress = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [addressMode, setAddressMode] = useState<'saved' | 'new'>(
    savedAddresses.length > 0 ? 'saved' : 'new'
  );
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    defaultSavedAddress?.id ?? null
  );
  const [saveToAddresses, setSaveToAddresses] = useState(false);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onBlur',
    defaultValues: {
      recipient: 'self',
      firstName: defaultSavedAddress?.fullName
        ? defaultSavedAddress.fullName.split(' ')[0]
        : user?.name || user?.username || '',
      lastName: defaultSavedAddress?.fullName
        ? defaultSavedAddress.fullName.split(' ').slice(1).join(' ')
        : user?.lastName || '',
      phone: user?.phoneNumber || user?.phone || '',
      email: user?.email || '',
      province: defaultSavedAddress?.state || selectedProvince,
      city: defaultSavedAddress?.city || selectedCity,
      postalCode: defaultSavedAddress?.zipCode ? persianDigits(defaultSavedAddress.zipCode) : '',
      address: defaultSavedAddress?.address || '',
      orderNote: '',
    },
  });

  const recipient = form.watch('recipient');

  const handleSelectSavedAddress = (addr: (typeof savedAddresses)[0]) => {
    setSelectedAddressId(addr.id);
    const parts = addr.fullName ? addr.fullName.trim().split(' ') : [];
    const fName = parts[0] || user?.name || user?.username || '';
    const lName = parts.slice(1).join(' ') || user?.lastName || '';

    form.setValue('firstName', fName, { shouldValidate: true });
    form.setValue('lastName', lName, { shouldValidate: true });
    form.setValue('province', addr.state || '', { shouldValidate: true });
    form.setValue('city', addr.city || '', { shouldValidate: true });
    form.setValue('postalCode', addr.zipCode ? persianDigits(addr.zipCode) : '', { shouldValidate: true });
    form.setValue('address', addr.address || '', { shouldValidate: true });
    toast.success('آدرس انتخاب شد');
  };

  const subtotalAfterDiscount = useMemo(() => {
    const netSubtotal = basketItems.reduce((sum, item) => {
      const unitNet = item.discountPrice ?? item.unitPrice ?? item.price;
      return sum + unitNet * item.quantity;
    }, 0);
    const coupon = appliedPromoCode ? Math.min(netSubtotal, Math.max(0, promoDiscountAmount)) : 0;
    return Math.max(0, netSubtotal - coupon);
  }, [basketItems, appliedPromoCode, promoDiscountAmount]);

  const shippingInfo = useMemo(
    () => calculateShippingCost(subtotalAfterDiscount, shippingMethod),
    [subtotalAfterDiscount, shippingMethod],
  );
  const shippingCost = shippingInfo.cost;

  const eligibleLineMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const line of promoEligibleLines) {
      if (line.discountAmount > 0) {
        map.set(line.productId, (map.get(line.productId) ?? 0) + line.discountAmount);
      }
    }
    return map;
  }, [promoEligibleLines]);

  const breakdown = useMemo(
    () =>
      computeOrderBreakdown({
        items: basketItems,
        couponDiscountAmount: appliedPromoCode ? promoDiscountAmount : 0,
        shippingCost,
        taxAmount: appliedPromoCode ? promoTaxAmount : null,
        vatRate: appliedPromoCode ? promoVatRate : null,
      }),
    [appliedPromoCode, basketItems, promoDiscountAmount, promoTaxAmount, promoVatRate, shippingCost],
  );

  const selectRecipient = (value: 'self' | 'other') => {
    form.setValue('recipient', value);
    if (value === 'self') {
      form.setValue('firstName', user?.name || user?.username || '');
      form.setValue('lastName', user?.lastName || '');
      form.setValue('phone', user?.phoneNumber || user?.phone || '');
    } else {
      form.setValue('firstName', '');
      form.setValue('lastName', '');
      form.setValue('phone', '');
    }
  };

  const goNext = async () => {
    if (step === 1) {
      const stepFields = [
        'firstName',
        'lastName',
        'phone',
        'email',
        'province',
        'city',
        'postalCode',
        'address',
      ] as const;
      const ok = await form.trigger([...stepFields]);
      if (!ok) {
        const firstInvalid = stepFields.find((f) => form.getFieldState(f).invalid);
        if (firstInvalid) form.setFocus(firstInvalid);
        trackActivity({
          eventType: 'checkout_friction',
          entityType: 'checkout',
          entityId: '1',
          metadata: {
            stage: 'validation',
            step: 1,
            invalidField: firstInvalid ?? 'unknown',
          },
        });
        toast.error('لطفاً خطاهای فرم را برطرف کنید', {
          description: 'فیلدهای قرمز را کامل و صحیح پر کنید.',
        });
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const onSubmit = async (values: CheckoutValues) => {
    if (!acceptTerms) {
      toast.error('پذیرش شرایط و قوانین الزامی است');
      return;
    }
    if (!user?.id) {
      toast.error('برای ثبت سفارش ابتدا وارد حساب کاربری شوید');
      navigate('/auth/login');
      return;
    }
    if (basketItems.length === 0) {
      toast.error('سبد خرید شما خالی است');
      return;
    }

    const shippingAddress = [
      `گیرنده: ${values.firstName} ${values.lastName}`,
      `تلفن: ${values.phone}`,
      `استان ${values.province}`,
      `شهر ${values.city}`,
      values.address,
      `کد پستی: ${values.postalCode}`,
    ]
      .filter(Boolean)
      .join('، ')
      .slice(0, 500);

    if (saveToAddresses && addressMode === 'new') {
      addSavedAddress({
        fullName: `${values.firstName} ${values.lastName}`.trim(),
        address: values.address,
        city: values.city,
        state: values.province,
        zipCode: values.postalCode,
        isDefault: savedAddresses.length === 0,
      });
    }

    setSubmitting(true);
    let isRedirectingToGateway = false;
    try {
      const orderTotal = breakdown.finalTotal;
      const itemCount = basketItems.reduce((sum, i) => sum + i.quantity, 0);
      const { order: createdOrder, paymentUrl, authority, expiresAt } = await submitOrder({
        userId: user.id,
        items: basketItems,
        shippingAddress,
        paymentMethod,
        discountCode: appliedPromoCode ?? undefined,
        totalPrice: orderTotal,
      });

      if (paymentMethod === 'online') {
        if (isSafePaymentUrl(paymentUrl)) {
          isRedirectingToGateway = true;
          setRedirecting(true);
          toast.info('در حال انتقال به درگاه پرداخت بانکی...');
          window.location.assign(paymentUrl);
          return;
        }
        // Order exists on backend without an immediate payment URL; let verification page check & offer retry.
        navigate(`/order-complete?orderId=${encodeURIComponent(createdOrder.id)}&status=PendingPayment`, {
          state: {
            orderId: createdOrder.id,
            orderDate: createdOrder.orderDate,
            amount: createdOrder.totalPrice || orderTotal,
            authority,
            expiresAt,
            paymentMethod: 'online',
          },
        });
        return;
      }

      // Cash on delivery ('cod'): clear basket and show receipt.
      trackActivity({
        eventType: 'purchase',
        entityType: 'order',
        entityId: createdOrder.id,
        value: orderTotal,
        quantity: itemCount,
        priority: 'critical',
        metadata: {
          shippingCost,
          shippingMethod,
          paymentMethod,
          productIds: basketItems.map((i) => i.id).slice(0, 10),
        },
      });
      await clearBasket().catch(() => clearLocalBasket());
      toast.success('سفارش شما با موفقیت ثبت شد');
      navigate(`/order-complete?orderId=${encodeURIComponent(createdOrder.id)}&status=cod`, {
        state: {
          orderId: createdOrder.id,
          orderDate: createdOrder.orderDate,
          amount: createdOrder.totalPrice || orderTotal,
          paymentMethod: 'cod',
        },
      });
    } catch (error) {
      trackActivity({
        eventType: 'checkout_friction',
        entityType: 'checkout',
        entityId: '3',
        value: breakdown.finalTotal,
        metadata: {
          stage: 'submit',
          step: 3,
          shippingMethod,
          paymentMethod,
          itemCount: basketItems.length,
        },
      });
      toast.error('خطا در ثبت سفارش', {
        description: error instanceof Error ? error.message : 'امکان ثبت سفارش وجود ندارد.',
      });
    } finally {
      if (!isRedirectingToGateway) {
        setSubmitting(false);
      }
    }
  };

  const getStepTitle = (currentStep: number) => {
    switch (currentStep) {
      case 1: return 'اطلاعات گیرنده';
      case 2: return 'روش ارسال';
      case 3: return 'روش پرداخت';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <SEO title={pageSeo['checkout'].title} description={pageSeo['checkout'].description} path={pageSeo['checkout'].path} noindex />
      <Navbar />

      <main className="flex-grow py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-8">
            <Button variant="ghost" className="gap-2" asChild>
              <Link to="/basket">
                <ArrowRight className="h-4 w-4" />
                بازگشت به سبد خرید
              </Link>
            </Button>
            <h1 className="text-2xl font-bold mx-auto">تکمیل اطلاعات</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="overflow-hidden mb-6">
                <div className="bg-muted p-4 border-b">
                  <div className="flex justify-between">
                    {[1, 2, 3].map((s) => (
                      <div
                        key={s}
                        className={`flex flex-col items-center ${s < step ? 'text-green-600' : s === step ? 'text-primary' : 'text-gray-400'}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 text-white ${s < step ? 'bg-green-500' : s === step ? 'bg-primary' : 'bg-gray-300'}`}>
                          {s < step ? <Check className="h-4 w-4" /> : s}
                        </div>
                        <span className="text-xs">{getStepTitle(s)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 relative">
                    <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-300 -translate-y-1/2" />
                    <div
                      className="absolute top-1/2 right-0 h-1 bg-primary -translate-y-1/2 transition-all"
                      style={{ width: `${((step - 1) / 2) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="p-6">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                      {step === 1 && (
                        <div className="space-y-6">
                          {/* Saved Addresses vs New Address Tabs */}
                          {savedAddresses.length > 0 && (
                            <div className="flex border-b pb-4 gap-2">
                              <Button
                                type="button"
                                variant={addressMode === 'saved' ? 'default' : 'outline'}
                                onClick={() => setAddressMode('saved')}
                                className="rounded-xl text-xs sm:text-sm font-semibold"
                              >
                                انتخاب از آدرس‌های من ({savedAddresses.length})
                              </Button>
                              <Button
                                type="button"
                                variant={addressMode === 'new' ? 'default' : 'outline'}
                                onClick={() => {
                                  setAddressMode('new');
                                  setSelectedAddressId(null);
                                  if (!form.getValues('province')) {
                                    form.setValue('province', selectedProvince);
                                  }
                                  if (!form.getValues('city')) {
                                    form.setValue('city', selectedCity);
                                  }
                                }}
                                className="rounded-xl text-xs sm:text-sm font-semibold"
                              >
                                افزودن یا ورود آدرس جدید
                              </Button>
                            </div>
                          )}

                          {addressMode === 'saved' && savedAddresses.length > 0 && (
                            <div className="space-y-3">
                              <h3 className="text-sm font-bold text-gray-700">یک آدرس را برای تحویل انتخاب کنید:</h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {savedAddresses.map((addr) => {
                                  const isSelected = selectedAddressId === addr.id;
                                  return (
                                    <div
                                      key={addr.id}
                                      dir="rtl"
                                      onClick={() => handleSelectSavedAddress(addr)}
                                      className={`p-4 rounded-xl border cursor-pointer text-right transition-all ${
                                        isSelected
                                          ? 'border-primary bg-primary/5 ring-1 ring-primary shadow-sm'
                                          : 'hover:border-gray-400 bg-white'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between mb-1.5">
                                        <span className="font-bold text-sm text-gray-900">{addr.fullName}</span>
                                        {addr.isDefault && (
                                          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                                            پیش‌فرض
                                          </span>
                                        )}
                                      </div>
                                      <p dir="rtl" className="text-xs text-gray-600 text-right line-clamp-2 leading-relaxed">
                                        {addr.state}، {addr.city}، {addr.address}
                                      </p>
                                      <div dir="rtl" className="mt-2 text-[11px] text-gray-400 flex items-center gap-1">
                                        <span>کدپستی:</span>
                                        <span dir="ltr" className="inline-block font-mono">{addr.zipCode}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <div className="pt-2 border-t space-y-5">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                              <MapPin className="h-5 w-5 text-primary" />
                              گیرنده سفارش کیست؟
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={() => selectRecipient('self')}
                                className={`flex items-center gap-3 rounded-xl border p-4 text-right transition ${recipient === 'self' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-gray-50'}`}
                              >
                                <User className="h-5 w-5 text-primary" />
                                <span>
                                  <span className="block text-sm font-bold">خودم</span>
                                  <span className="block text-xs text-gray-500">اطلاعات حساب کاربری من</span>
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => selectRecipient('other')}
                                className={`flex items-center gap-3 rounded-xl border p-4 text-right transition ${recipient === 'other' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-gray-50'}`}
                              >
                                <UserPlus className="h-5 w-5 text-primary" />
                                <span>
                                  <span className="block text-sm font-bold">شخص دیگر</span>
                                  <span className="block text-xs text-gray-500">اطلاعات گیرنده را وارد می‌کنم</span>
                                </span>
                              </button>
                            </div>

                            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                              <div className="text-right">
                                <span className="font-semibold text-sm text-gray-800 flex items-center gap-1.5">
                                  <MapPin className="w-4 h-4 text-primary" />
                                  ثبت آدرس با نقشه آنلاین
                                </span>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  با مشخص کردن موقعیت روی نقشه، استان، شهر، کدپستی و آدرس متنی به صورت هوشمند پر می‌شوند.
                                </p>
                              </div>
                              <div className="w-full sm:w-auto shrink-0">
                                <OpenStreetMapPicker
                                  onAddressSelect={(data: PinnedAddressData) => {
                                    if (data.addressText) form.setValue('address', data.addressText, { shouldValidate: true });
                                    if (data.city) form.setValue('city', data.city, { shouldValidate: true });
                                    if (data.province) form.setValue('province', data.province, { shouldValidate: true });
                                    if (data.postalCode) form.setValue('postalCode', persianDigits(data.postalCode), { shouldValidate: true });
                                    toast.success('آدرس از روی نقشه با موفقیت درج شد. در صورت تمایل می‌توانید آن را ویرایش کنید.');
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="firstName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>نام گیرنده <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input maxLength={50} placeholder="نام" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="lastName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>نام خانوادگی گیرنده <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input maxLength={50} placeholder="نام خانوادگی" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="phone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>شماره موبایل <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input inputMode="numeric" maxLength={11} placeholder="09xxxxxxxxx" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>ایمیل (اختیاری)</FormLabel>
                                  <FormControl>
                                    <Input type="email" maxLength={255} placeholder="example@mail.com" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={form.control}
                              name="province"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>استان <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input dir="rtl" className="text-right" maxLength={50} placeholder="استان" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="city"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>شهر <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input dir="rtl" className="text-right" maxLength={50} placeholder="شهر" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="postalCode"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>کد پستی <span className="text-destructive">*</span></FormLabel>
                                  <FormControl>
                                    <Input inputMode="numeric" maxLength={10} placeholder="۱۰ رقم" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>آدرس کامل <span className="text-destructive">*</span></FormLabel>
                                <FormControl>
                                  <Textarea
                                    dir="rtl"
                                    maxLength={300}
                                    className="min-h-[100px] text-right"
                                    placeholder="خیابان، کوچه، پلاک، واحد"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {addressMode === 'new' && (
                            <div className="flex items-center gap-2 pt-2">
                              <input
                                type="checkbox"
                                id="saveAddressCheckbox"
                                checked={saveToAddresses}
                                onChange={(e) => setSaveToAddresses(e.target.checked)}
                                className="rounded border-gray-300 text-primary focus:ring-primary"
                              />
                              <label htmlFor="saveAddressCheckbox" className="text-xs text-gray-700 cursor-pointer select-none">
                                ذخیره این آدرس در حساب کاربری من برای خریدهای آینده
                              </label>
                            </div>
                          )}
                        </div>
                      )}

                      {step === 2 && (
                        <div>
                          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
                            <Package className="h-5 w-5 text-primary" />
                            روش ارسال
                          </h2>

                          <div className="space-y-4">
                            {SHIPPING_OPTIONS.map((option) => (
                              <div
                                key={option.id}
                                onClick={() => setShippingMethod(option.id)}
                                className={`border rounded-lg p-4 cursor-pointer transition ${shippingMethod === option.id ? 'bg-primary/5 border-primary' : 'hover:bg-gray-50'}`}
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="shipping"
                                    className="ml-1"
                                    checked={shippingMethod === option.id}
                                    onChange={() => setShippingMethod(option.id)}
                                  />
                                  <label className="flex-grow cursor-pointer">
                                    <span className="font-medium text-sm">{option.title}</span>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-1">{option.desc}</p>
                                  </label>
                                  <div className="text-left shrink-0 whitespace-nowrap">
                                    {option.isFreightCollect ? (
                                      <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-xs font-bold">
                                        {option.priceLabel || 'پس کرایه'}
                                      </span>
                                    ) : shippingInfo.isFree ? (
                                      <div className="flex flex-col items-end gap-0.5">
                                        <span className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-xs font-bold">
                                          رایگان
                                        </span>
                                        <span className="text-[11px] text-gray-400 line-through tabular-nums">
                                          {option.price.toLocaleString('fa-IR')} تومان
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="font-bold text-sm tabular-nums">
                                        {option.price.toLocaleString('fa-IR')} تومان
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}

                            {shippingInfo.isFreightCollect ? (
                              <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                                هزینه ارسال از طریق تیپاکس به‌صورت <strong>پس کرایه</strong> هنگام تحویل به مامور تیپاکس پرداخت می‌شود و به مبلغ پرداخت آنلاین اضافه نمی‌گردد.
                              </div>
                            ) : shippingInfo.isFree ? (
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 font-medium">
                                تبریک! سفارش شما مشمول ارسال رایگان شده است.
                              </div>
                            ) : (
                              <div className="rounded-lg border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 text-xs text-slate-600">
                                با خرید بالای ۱۵ میلیون تومان، ارسال سفارش شما رایگان خواهد بود.
                                {shippingInfo.remainingForFree > 0 && (
                                  <span className="mr-1 font-medium text-primary tabular-nums">
                                    ({shippingInfo.remainingForFree.toLocaleString('fa-IR')} تومان تا ارسال رایگان)
                                  </span>
                                )}
                              </div>
                            )}

                            <FormField
                              control={form.control}
                              name="orderNote"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>توضیحات سفارش (اختیاری)</FormLabel>
                                  <FormControl>
                                    <Textarea
                                      maxLength={500}
                                      placeholder="هر توضیح اضافی برای سفارش خود را اینجا بنویسید..."
                                      className="min-h-[100px]"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      )}

                      {step === 3 && (
                        <div>
                          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
                            <CreditCard className="h-5 w-5 text-primary" />
                            روش پرداخت
                          </h2>

                          <div className="space-y-4">
                            {[
                              { id: 'online', title: 'پرداخت آنلاین', desc: 'پرداخت از طریق درگاه بانکی' },
                              { id: 'cod', title: 'پرداخت در محل', desc: 'پرداخت هنگام دریافت سفارش' },
                            ].map((option) => (
                              <div
                                key={option.id}
                                className={`border rounded-lg p-4 cursor-pointer transition ${paymentMethod === option.id ? 'bg-primary/5 border-primary' : 'hover:bg-gray-50'}`}
                                onClick={() => setPaymentMethod(option.id)}
                              >
                                <div className="flex items-center">
                                  <input
                                    type="radio"
                                    name="payment"
                                    className="ml-2"
                                    checked={paymentMethod === option.id}
                                    onChange={() => setPaymentMethod(option.id)}
                                  />
                                  <label className="flex-grow cursor-pointer">
                                    <span className="font-medium">{option.title}</span>
                                    <p className="text-sm text-gray-500 mt-1">{option.desc}</p>
                                  </label>
                                </div>
                              </div>
                            ))}

                            <div className="mt-8 text-sm text-gray-500 flex items-start gap-2">
                              <input
                                type="checkbox"
                                id="terms"
                                className="mt-1"
                                checked={acceptTerms}
                                onChange={(e) => setAcceptTerms(e.target.checked)}
                              />
                              <label htmlFor="terms">
                                با ثبت سفارش، <a href="#" className="text-primary hover:underline">شرایط و قوانین</a> استفاده از سرویس‌های سایت را می‌پذیرم.
                              </label>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between mt-8">
                        {step > 1 ? (
                          <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
                            مرحله قبل
                          </Button>
                        ) : <span />}

                        {step < 3 ? (
                          <Button type="button" onClick={goNext}>
                            مرحله بعد
                          </Button>
                        ) : (
                          <Button type="submit" disabled={submitting || redirecting} className="gap-2">
                            {(submitting || redirecting) && <Loader2 className="h-4 w-4 animate-spin" />}
                            {redirecting
                              ? 'در حال انتقال به درگاه پرداخت بانکی...'
                              : submitting
                                ? 'در حال ثبت...'
                                : 'ثبت سفارش'}
                          </Button>
                        )}
                      </div>

                      {redirecting && (
                        <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-center text-sm font-medium text-primary flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                          <span>در حال انتقال به درگاه پرداخت بانکی... لطفاً صفحه را نبندید.</span>
                        </div>
                      )}
                    </form>
                  </Form>
                </div>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold">خلاصه سفارش</h2>
                  <button
                    type="button"
                    className="text-sm text-gray-500 flex items-center gap-1 lg:hidden"
                    onClick={() => setShowSummary(!showSummary)}
                  >
                    {showSummary ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        بستن
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        مشاهده
                      </>
                    )}
                  </button>
                </div>

                <div className={`space-y-4 ${!showSummary && 'hidden lg:block'}`}>
                  <div className="space-y-3">
                    {basketItems.length === 0 ? (
                      <div className="text-center py-6 text-sm text-gray-500">
                        <p>سبد خرید شما خالی است</p>
                        <Button variant="link" asChild className="mt-2 text-primary">
                          <Link to="/">مشاهده محصولات</Link>
                        </Button>
                      </div>
                    ) : (
                      basketItems.map((item) => (
                        <div key={item.id} className="flex gap-3 items-center border-b pb-3 last:border-b-0">
                          <div className="w-14 h-14 rounded-md border overflow-hidden flex-shrink-0 bg-white">
                            <img src={toImageSrc(item.image)} alt={item.name} className="w-full h-full object-contain" />
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="text-xs font-semibold text-gray-800 truncate">{item.name}</div>
                            <div className="text-xs font-bold mt-1 text-gray-900">
                              {item.discountPrice ? (
                                <>
                                  <span className="line-through text-[11px] text-gray-400 ml-1">
                                    {item.price.toLocaleString()}
                                  </span>
                                  <span>{item.discountPrice.toLocaleString()} تومان</span>
                                </>
                              ) : (
                                <span>{item.price.toLocaleString()} تومان</span>
                              )}
                            </div>
                            {eligibleLineMap.has(item.id) && (
                              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                                <Tag className="h-2.5 w-2.5" />
                                شامل {eligibleLineMap.get(item.id)!.toLocaleString('fa-IR')} تومان تخفیف
                              </div>
                            )}
                            {/* Quantity Controls in Checkout */}
                            <div className="flex items-center gap-1.5 mt-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(item.id, item.quantity + 1).catch((err) =>
                                    toast.error(formatBasketErrorMessage(err)),
                                  )
                                }
                                className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition"
                                title="افزایش تعداد"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.quantity > 1) {
                                    void updateQuantity(item.id, item.quantity - 1).catch((err) =>
                                      toast.error(formatBasketErrorMessage(err)),
                                    );
                                  } else {
                                    void removeItem(item.id).catch((err) =>
                                      toast.error(formatBasketErrorMessage(err)),
                                    );
                                  }
                                }}
                                className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition"
                                title={item.quantity > 1 ? 'کاهش تعداد' : 'حذف محصول'}
                              >
                                {item.quantity > 1 ? <Minus className="w-3 h-3" /> : <Trash2 className="w-3 h-3 text-red-500" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <hr />

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-gray-700">کد تخفیف</div>
                    <PromoCodeBox />
                  </div>

                  <hr />

                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">جمع کالاها ({basketItems.length} کالا):</span>
                      <span>{breakdown.originalSubtotal.toLocaleString('fa-IR')} تومان</span>
                    </div>

                    <div className="flex justify-between text-red-500">
                      <span>تخفیف کالاها:</span>
                      <span>
                        {breakdown.productDiscount > 0
                          ? `-${breakdown.productDiscount.toLocaleString('fa-IR')} تومان`
                          : '۰ تومان'}
                      </span>
                    </div>

                    <div className="flex justify-between text-emerald-600">
                      <span className="flex items-center gap-1">
                        <span>تخفیف کد تخفیف</span>
                        {appliedPromoCode && (
                          <span dir="ltr" className="font-mono text-[10px] bg-emerald-50 border border-emerald-200 rounded px-1">
                            {appliedPromoCode}
                          </span>
                        )}
                        :
                      </span>
                      <span>
                        {breakdown.couponDiscount > 0
                          ? `-${breakdown.couponDiscount.toLocaleString('fa-IR')} تومان`
                          : '۰ تومان'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">هزینه ارسال:</span>
                      {shippingInfo.isFreightCollect && basketItems.length > 0 ? (
                        <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[11px] font-bold">
                          پس کرایه
                        </span>
                      ) : shippingInfo.isFree && basketItems.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[11px] font-bold">
                            رایگان
                          </span>
                          <span className="tabular-nums text-emerald-700 font-medium">۰ تومان</span>
                        </span>
                      ) : (
                        <span className="tabular-nums">{breakdown.shipping.toLocaleString('fa-IR')} تومان</span>
                      )}
                    </div>
                    {shippingInfo.isFreightCollect && basketItems.length > 0 && (
                      <p className="text-[11px] text-amber-700 leading-relaxed">
                        هزینه ارسال تیپاکس هنگام تحویل به مامور تیپاکس پرداخت می‌شود.
                      </p>
                    )}
                    {!shippingInfo.isFree && !shippingInfo.isFreightCollect && basketItems.length > 0 && (
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        با خرید بالای ۱۵ میلیون تومان، ارسال سفارش شما رایگان خواهد بود.
                      </p>
                    )}

                    <div className="flex justify-between">
                      <span className="text-gray-600">مالیات بر ارزش افزوده:</span>
                      <span>{breakdown.taxAmount.toLocaleString('fa-IR')} تومان</span>
                    </div>

                    <div className="flex justify-between font-bold text-base mt-3 pt-3 border-t">
                      <span>مبلغ قابل پرداخت:</span>
                      <span>{breakdown.finalTotal.toLocaleString('fa-IR')} تومان</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CheckoutPage;
