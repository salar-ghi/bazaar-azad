import {
  postCalculateDiscount,
  type ApiCalculateDiscountItem,
  type ApiCalculateDiscountResponse,
  type ApiDiscountEligibleLine,
} from '@/lib/api';
import type { BasketItem } from '@/lib/services/basketService';

export interface PromoEligibleLine {
  productId: number;
  discountAmount: number;
  lineTotal?: number;
  discountName?: string;
  reason?: string;
}

export interface CalculateDiscountParams {
  code: string;
  userId?: string | number | null;
  channel?: 'online' | (string & {});
  items: ApiCalculateDiscountItem[];
  shippingCost?: number;
  signal?: AbortSignal;
}

export interface CalculateDiscountResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  subtotal?: number;
  productDiscountAmount?: number;
  taxAmount?: number;
  vatRate?: number;
  finalTotal?: number;
  eligibleLines: PromoEligibleLine[];
  message: string;
  reasonCode?: string;
}

export interface OrderBreakdown {
  originalSubtotal: number;
  netSubtotal: number;
  productDiscount: number;
  couponDiscount: number;
  shipping: number;
  taxAmount: number;
  finalTotal: number;
}

const PERSIAN_CHAR_RE = /[\u0600-\u06FF]/;

export function localizePromoMessage(
  reasonCode?: string | null,
  serverMessage?: string | null,
  isValid = false,
): string {
  const trimmedMsg = (serverMessage ?? '').trim();
  if (trimmedMsg && PERSIAN_CHAR_RE.test(trimmedMsg)) {
    return trimmedMsg;
  }

  const hay = `${reasonCode ?? ''} ${trimmedMsg}`.toLowerCase();

  if (isValid) {
    return trimmedMsg || 'کد تخفیف با موفقیت اعمال شد.';
  }

  if (hay.includes('expired') || hay.includes('end date') || hay.includes('ended')) {
    return 'مهلت استفاده از این کد تخفیف به پایان رسیده است.';
  }
  if (hay.includes('not started') || hay.includes('not active yet') || hay.includes('upcoming')) {
    return 'زمان استفاده از این کد تخفیف هنوز فرا نرسیده است.';
  }
  if (hay.includes('usage') || hay.includes('limit') || hay.includes('exhausted') || hay.includes('already used')) {
    return 'سقف مجاز استفاده از این کد تخفیف تکمیل شده است.';
  }
  if (hay.includes('minimum') || hay.includes('min_order') || hay.includes('minorder') || hay.includes('min amount')) {
    return 'مبلغ سبد خرید کمتر از حداقل مبلغ مجاز برای این کد تخفیف است.';
  }
  if (hay.includes('user') || hay.includes('customer') || hay.includes('login') || hay.includes('auth')) {
    return 'این کد تخفیف برای حساب کاربری شما معتبر نیست یا نیاز به ورود به حساب دارید.';
  }
  if (hay.includes('category')) {
    return 'این کد تخفیف شامل دسته‌بندی محصولات سبد خرید شما نمی‌شود.';
  }
  if (hay.includes('brand')) {
    return 'این کد تخفیف شامل برند محصولات سبد خرید شما نمی‌شود.';
  }
  if (hay.includes('product') || hay.includes('item') || hay.includes('eligible')) {
    return 'این کد تخفیف روی محصولات موجود در سبد خرید شما قابل اعمال نیست.';
  }
  if (hay.includes('channel')) {
    return 'این کد تخفیف برای خرید آنلاین فعال نیست.';
  }
  if (hay.includes('inactive') || hay.includes('disabled')) {
    return 'این کد تخفیف در حال حاضر غیرفعال است.';
  }
  if (hay.includes('not found') || hay.includes('invalid') || hay.includes('unknown')) {
    return 'کد تخفیف وارد شده معتبر نیست.';
  }

  return trimmedMsg || 'کد تخفیف وارد شده معتبر نیست.';
}

export function mapBasketItemsToDiscountLines(
  items: readonly BasketItem[],
): ApiCalculateDiscountItem[] {
  return items
    .filter((item) => item && item.id > 0 && item.quantity > 0)
    .map((item) => ({
      productId: item.id,
      quantity: item.quantity,
      unitPrice: item.discountPrice ?? item.unitPrice ?? item.price,
      ...(item.categoryId != null ? { categoryId: item.categoryId } : {}),
      ...((item as { brandId?: number }).brandId != null
        ? { brandId: (item as { brandId?: number }).brandId }
        : {}),
      ...(item.category ? { category: item.category } : {}),
      ...(item.brand ? { brand: item.brand } : {}),
    }));
}

function normalizeEligibleLines(
  rawLines?: ApiDiscountEligibleLine[],
): PromoEligibleLine[] {
  if (!Array.isArray(rawLines)) return [];
  return rawLines
    .filter((line) => line && line.productId != null)
    .map((line) => ({
      productId: Number(line.productId),
      discountAmount: Math.max(0, Number(line.discountAmount ?? line.discount ?? 0)),
      ...(line.lineTotal != null ? { lineTotal: Number(line.lineTotal) } : {}),
      ...(line.discountName || line.name
        ? { discountName: String(line.discountName ?? line.name) }
        : {}),
      ...(line.reason ? { reason: String(line.reason) } : {}),
    }))
    .filter((line) => Number.isFinite(line.productId) && line.productId > 0);
}

function normalizeDiscountResponse(
  code: string,
  ok: boolean,
  data: ApiCalculateDiscountResponse,
): CalculateDiscountResult {
  const discountAmount = Math.max(
    0,
    Number(data.discountAmount ?? data.totalDiscount ?? data.couponDiscount ?? 0),
  );
  const explicitValid = data.isValid ?? data.valid ?? data.applied;
  const valid = Boolean(ok && (explicitValid ?? discountAmount > 0) && discountAmount > 0);
  const rawMessage = data.message ?? data.reason ?? data.error;
  const reasonCode = data.reasonCode ?? data.errorCode;

  const eligibleLines = normalizeEligibleLines(
    data.eligibleLines ?? data.lines ?? data.items,
  );

  return {
    valid,
    code: (data.code ?? data.discountCode ?? code).trim(),
    discountAmount: valid ? discountAmount : 0,
    subtotal: data.subtotal != null ? Number(data.subtotal) : undefined,
    productDiscountAmount:
      data.productDiscountAmount != null
        ? Number(data.productDiscountAmount)
        : data.productDiscount != null
          ? Number(data.productDiscount)
          : undefined,
    taxAmount:
      data.taxAmount != null
        ? Number(data.taxAmount)
        : data.vatAmount != null
          ? Number(data.vatAmount)
          : undefined,
    vatRate:
      data.vatRate != null
        ? Number(data.vatRate)
        : data.taxRate != null
          ? Number(data.taxRate)
          : undefined,
    finalTotal:
      data.finalTotal != null
        ? Number(data.finalTotal)
        : data.payableAmount != null
          ? Number(data.payableAmount)
          : undefined,
    eligibleLines: valid ? eligibleLines : [],
    message: localizePromoMessage(reasonCode, rawMessage, valid),
    reasonCode,
  };
}

export async function calculateDiscount(
  params: CalculateDiscountParams,
): Promise<CalculateDiscountResult> {
  const trimmedCode = params.code.trim();
  if (!trimmedCode) {
    return {
      valid: false,
      code: '',
      discountAmount: 0,
      eligibleLines: [],
      message: 'لطفاً کد تخفیف را وارد کنید.',
      reasonCode: 'empty_code',
    };
  }

  if (!params.items.length) {
    return {
      valid: false,
      code: trimmedCode,
      discountAmount: 0,
      eligibleLines: [],
      message: 'سبد خرید شما خالی است.',
      reasonCode: 'empty_cart',
    };
  }

  const { ok, data } = await postCalculateDiscount(
    {
      code: trimmedCode,
      userId: params.userId ?? null,
      channel: params.channel ?? 'online',
      items: params.items,
      ...(params.shippingCost != null ? { shippingCost: params.shippingCost } : {}),
    },
    params.signal,
  );

  return normalizeDiscountResponse(trimmedCode, ok, data);
}

export function computeOrderBreakdown(params: {
  items: readonly BasketItem[];
  couponDiscountAmount?: number;
  shippingCost?: number;
  taxAmount?: number | null;
  vatRate?: number | null;
}): OrderBreakdown {
  const originalSubtotal = params.items.reduce((sum, item) => {
    const unitOriginal =
      item.originalPrice && item.originalPrice > item.price
        ? item.originalPrice
        : item.price;
    return sum + unitOriginal * item.quantity;
  }, 0);

  const netSubtotal = params.items.reduce((sum, item) => {
    const unitNet = item.discountPrice ?? item.unitPrice ?? item.price;
    return sum + unitNet * item.quantity;
  }, 0);

  const productDiscount = Math.max(0, originalSubtotal - netSubtotal);
  const couponDiscount = Math.min(
    netSubtotal,
    Math.max(0, Number(params.couponDiscountAmount ?? 0)),
  );
  const shipping = Math.max(0, Number(params.shippingCost ?? 0));
  const taxableBase = Math.max(0, netSubtotal - couponDiscount);
  const taxAmount =
    params.taxAmount != null && Number.isFinite(params.taxAmount)
      ? Math.max(0, params.taxAmount)
      : params.vatRate != null && params.vatRate > 0
        ? Math.round(taxableBase * params.vatRate)
        : 0;

  const finalTotal = taxableBase + shipping + taxAmount;

  return {
    originalSubtotal,
    netSubtotal,
    productDiscount,
    couponDiscount,
    shipping,
    taxAmount,
    finalTotal,
  };
}
