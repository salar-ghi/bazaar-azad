import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import {
  calculateDiscount,
  computeOrderBreakdown,
  localizePromoMessage,
  mapBasketItemsToDiscountLines,
} from './promotionService';
import { submitOrder } from './orderService';
import { useBasketStore } from '@/store/basketStore';

const sampleApiItem = {
  id: 10,
  name: 'کفش ورزشی',
  price: 1000000,
  discountPrice: 800000,
  rating: 4.6,
  image: '/placeholder.svg',
  category: 'sports',
  categoryId: 5,
  brand: 'Nike',
  quantity: 2,
  source: 'api',
  isMock: false,
};

describe('promotionService & basketStore promo flow', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    useBasketStore.setState({
      items: [sampleApiItem],
      appliedPromoCode: null,
      promoDiscountAmount: 0,
      promoEligibleLines: [],
      promoMessage: null,
      promoTaxAmount: null,
      promoVatRate: null,
      promoIsValidating: false,
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    useBasketStore.setState({
      items: [],
      appliedPromoCode: null,
      promoDiscountAmount: 0,
      promoEligibleLines: [],
      promoMessage: null,
      promoTaxAmount: null,
      promoVatRate: null,
      promoIsValidating: false,
    });
  });

  test('calculateDiscount calls POST /api/Promotion/discounts/calculate and normalizes eligibleLines', async () => {
    let capturedUrl = '';
    let capturedMethod = '';
    let capturedBody = null;

    globalThis.fetch = async (url, init) => {
      capturedUrl = String(url);
      capturedMethod = init?.method ?? 'GET';
      capturedBody = JSON.parse(String(init?.body ?? '{}'));
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            valid: true,
            code: 'SAVE200',
            discountAmount: 200000,
            taxAmount: 140000,
            message: 'تخفیف با موفقیت اعمال شد',
            eligibleLines: [
              { productId: 10, discountAmount: 200000, discountName: 'کد نوروزی' },
            ],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    };

    const result = await calculateDiscount({
      code: ' SAVE200 ',
      userId: 'user-7',
      channel: 'online',
      items: mapBasketItemsToDiscountLines([sampleApiItem]),
    });

    expect(capturedMethod).toBe('POST');
    expect(capturedUrl).toContain('/Promotion/discounts/calculate');
    expect(capturedBody.code).toBe('SAVE200');
    expect(capturedBody.userId).toBe('user-7');
    expect(capturedBody.channel).toBe('online');
    expect(capturedBody.items[0]).toMatchObject({
      productId: 10,
      quantity: 2,
      unitPrice: 800000,
      categoryId: 5,
      brand: 'Nike',
    });

    expect(result.valid).toBe(true);
    expect(result.code).toBe('SAVE200');
    expect(result.discountAmount).toBe(200000);
    expect(result.taxAmount).toBe(140000);
    expect(result.eligibleLines).toEqual([
      { productId: 10, discountAmount: 200000, discountName: 'کد نوروزی' },
    ]);
  });

  test('localizes server rejection messages into clear Persian and preserves Persian messages', async () => {
    expect(localizePromoMessage('expired', 'Coupon expired')).toContain('پایان');
    expect(localizePromoMessage('usage_limit', 'Usage limit reached')).toContain('سقف');
    expect(localizePromoMessage('minimum_order', 'Below minimum order amount')).toContain('حداقل');
    expect(localizePromoMessage('category', 'Not eligible for category')).toContain('دسته‌بندی');
    expect(localizePromoMessage('brand', 'Not eligible for brand')).toContain('برند');
    expect(localizePromoMessage('product', 'Not eligible for product')).toContain('محصولات');
    expect(localizePromoMessage('user', 'Not eligible for user')).toContain('حساب کاربری');
    expect(localizePromoMessage('any', 'حداقل خرید ۵۰۰ هزار تومان است.')).toBe(
      'حداقل خرید ۵۰۰ هزار تومان است.',
    );

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          valid: false,
          reasonCode: 'minimum_order',
          message: 'Minimum order not met',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );

    const rejected = await calculateDiscount({
      code: 'MIN500',
      userId: 'user-7',
      channel: 'online',
      items: mapBasketItemsToDiscountLines([sampleApiItem]),
    });

    expect(rejected.valid).toBe(false);
    expect(rejected.discountAmount).toBe(0);
    expect(rejected.eligibleLines).toEqual([]);
    expect(rejected.message).toContain('حداقل');
  });

  test('computeOrderBreakdown computes exact subtotal, product discount, coupon, shipping, VAT, and final total', () => {
    const breakdown = computeOrderBreakdown({
      items: [sampleApiItem], // original 2,000,000, net 1,600,000 -> productDiscount 400,000
      couponDiscountAmount: 200000,
      shippingCost: 35000,
      taxAmount: 140000,
    });

    expect(breakdown).toEqual({
      originalSubtotal: 2000000,
      netSubtotal: 1600000,
      productDiscount: 400000,
      couponDiscount: 200000,
      shipping: 35000,
      taxAmount: 140000,
      finalTotal: 1575000,
    });

    const clamped = computeOrderBreakdown({
      items: [sampleApiItem],
      couponDiscountAmount: 99999999,
      shippingCost: 35000,
      vatRate: 0.1,
    });
    expect(clamped.couponDiscount).toBe(1600000);
    expect(clamped.taxAmount).toBe(0);
    expect(clamped.finalTotal).toBe(35000);
  });

  test('basketStore persists promo, re-validates on change, clears when ineligible, and keeps on 5xx', async () => {
    let mode = 'valid';
    globalThis.fetch = async () => {
      if (mode === 'valid') {
        return new Response(
          JSON.stringify({
            valid: true,
            code: 'FALL100',
            discountAmount: 100000,
            eligibleLines: [{ productId: 10, discountAmount: 100000 }],
            message: 'تخفیف پاییزه اعمال شد',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (mode === 'server-error') {
        return new Response('Internal Server Error', { status: 500 });
      }
      return new Response(
        JSON.stringify({
          valid: false,
          reasonCode: 'minimum_order',
          message: 'Minimum order not met',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    };

    const applied = await useBasketStore.getState().applyPromoCode('FALL100', 'u-1');
    expect(applied.valid).toBe(true);
    expect(useBasketStore.getState().appliedPromoCode).toBe('FALL100');
    expect(useBasketStore.getState().promoDiscountAmount).toBe(100000);
    expect(useBasketStore.getState().promoEligibleLines).toHaveLength(1);
    expect(useBasketStore.getState().promoMessage).toBe('تخفیف پاییزه اعمال شد');

    // Transient 5xx preserves applied coupon
    mode = 'server-error';
    await useBasketStore.getState().revalidatePromoCode('u-1', { notifyOnClear: false });
    expect(useBasketStore.getState().appliedPromoCode).toBe('FALL100');
    expect(useBasketStore.getState().promoDiscountAmount).toBe(100000);

    // Explicit ineligibility clears coupon cleanly
    mode = 'ineligible';
    await useBasketStore.getState().revalidatePromoCode('u-1', { notifyOnClear: false });
    expect(useBasketStore.getState().appliedPromoCode).toBeNull();
    expect(useBasketStore.getState().promoDiscountAmount).toBe(0);
    expect(useBasketStore.getState().promoEligibleLines).toEqual([]);
    expect(useBasketStore.getState().promoMessage).toBeNull();
  });

  test('submitOrder passes discountCode in POST /api/Order/orders payload when present', async () => {
    let sentPayload = null;
    globalThis.fetch = async (_url, init) => {
      sentPayload = JSON.parse(String(init?.body ?? '{}'));
      return new Response(
        JSON.stringify({
          order: {
            id: 'ord-guid-1',
            orderDate: '2026-12-20T10:00:00Z',
            status: 'PendingPayment',
            totalPrice: 1435000,
            items: [],
          },
          paymentUrl: 'https://gateway.example.com/pay/1',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    };

    await submitOrder({
      userId: 'u-1',
      items: [sampleApiItem],
      shippingAddress: 'تهران',
      paymentMethod: 'online',
      discountCode: ' FALL100 ',
      totalPrice: 1435000,
    });
    expect(sentPayload.discountCode).toBe('FALL100');

    await submitOrder({
      userId: 'u-1',
      items: [sampleApiItem],
      shippingAddress: 'تهران',
      paymentMethod: 'cod',
      totalPrice: 1635000,
    });
    expect(sentPayload.discountCode).toBeUndefined();
  });
});
