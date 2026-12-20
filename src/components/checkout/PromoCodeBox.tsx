import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useBasketStore } from '@/store/basketStore';
import { useUserStore } from '@/store/userStore';

interface PromoCodeBoxProps {
  compact?: boolean;
}

const PromoCodeBox: React.FC<PromoCodeBoxProps> = ({ compact = false }) => {
  const [inputCode, setInputCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const appliedPromoCode = useBasketStore((state) => state.appliedPromoCode);
  const promoDiscountAmount = useBasketStore((state) => state.promoDiscountAmount);
  const promoMessage = useBasketStore((state) => state.promoMessage);
  const promoIsValidating = useBasketStore((state) => state.promoIsValidating);
  const applyPromoCode = useBasketStore((state) => state.applyPromoCode);
  const clearPromoCode = useBasketStore((state) => state.clearPromoCode);

  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const userId = useUserStore((state) => state.user?.id);

  const handleApply = async () => {
    const trimmed = inputCode.trim();
    if (!trimmed) {
      setErrorMsg('لطفاً کد تخفیف را وارد کنید.');
      toast.error('لطفاً کد تخفیف را وارد کنید.');
      return;
    }

    setErrorMsg(null);
    try {
      const result = await applyPromoCode(trimmed, isAuthenticated ? userId : null);
      if (result.valid) {
        setInputCode('');
        setErrorMsg(null);
        toast.success('کد تخفیف اعمال شد', {
          description: `${result.discountAmount.toLocaleString('fa-IR')} تومان تخفیف روی سفارش شما محاسبه شد.`,
        });
      } else {
        setErrorMsg(result.message);
        toast.error('کد تخفیف اعمال نشد', {
          description: result.message,
        });
      }
    } catch {
      const msg = 'خطا در ارتباط با سرور برای بررسی کد تخفیف. لطفاً دوباره تلاش کنید.';
      setErrorMsg(msg);
      toast.error('خطا در بررسی کد تخفیف', { description: msg });
    }
  };

  const handleRemove = () => {
    clearPromoCode();
    setErrorMsg(null);
    toast.info('کد تخفیف حذف شد');
  };

  return (
    <div className="space-y-2" dir="rtl">
      {appliedPromoCode ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-900">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                  <span>کد تخفیف</span>
                  <span
                    dir="ltr"
                    className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-emerald-700 border border-emerald-200"
                  >
                    <Tag className="h-3 w-3" />
                    {appliedPromoCode}
                  </span>
                  {promoIsValidating && (
                    <Loader2 className="h-3 w-3 animate-spin text-emerald-600" />
                  )}
                </div>
                <div className="text-[11px] font-medium text-emerald-700 mt-1">
                  {promoDiscountAmount.toLocaleString('fa-IR')} تومان صرفه‌جویی
                </div>
                {promoMessage && promoMessage !== 'کد تخفیف با موفقیت اعمال شد.' && (
                  <div className="text-[10px] text-emerald-700/90 mt-0.5 leading-4">
                    {promoMessage}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              aria-label="حذف کد تخفیف"
              className="rounded p-1 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-900 transition shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <Input
              dir="ltr"
              placeholder="کد تخفیف"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleApply();
                }
              }}
              disabled={promoIsValidating}
              className={`${compact ? 'h-8 text-[11px]' : 'h-9 text-xs'} text-right placeholder:text-right font-mono`}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={promoIsValidating}
              onClick={() => void handleApply()}
              className={`${compact ? 'h-8 text-[11px]' : 'h-9 text-xs'} shrink-0 gap-1.5`}
            >
              {promoIsValidating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {promoIsValidating ? 'بررسی...' : 'اعمال'}
            </Button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700 leading-5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PromoCodeBox;
