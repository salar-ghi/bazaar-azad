import { afterEach, describe, expect, test } from 'bun:test';
import {
  classifyPaymentState,
  getOrderPaymentStatus,
  getOrderStatusLabel,
  isCodPaymentMethod,
  isRetryableOrderStatus,
  isSafePaymentUrl,
  mapApiOrder,
  retryOrderPayment,
  submitOrder,
} from './orderService';
import { useBasketStore } from '@/store/basketStore';

const GUID_ORDER_ID = '3f2504e0-4f89-11d3-9a0c-0305e82c3301';

describe('orderService payment gateway & GUID order IDs', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    useBasketStore.setState({ items: [], error: null });
  });

  test('mapApiOrder keeps GUID order IDs as strings instead of NaN', () => {
    const mapped = mapApiOrder({
      id: GUID_ORDER_ID,
      orderDate: '2026-12-20T08:00:00Z',
      status: 'PendingPayment',
      totalPrice: 1250000,
      paymentMethod: 'online',
      items: [
        {
          id: 1,
          productId: 42,
          productName: 'کرم مرطوب‌کننده',
          quantity: 2,
          price: 625000,
        },
      ],
    });

    expect(mapped.id).toBe(GUID_ORDER_ID);
    expect(typeof mapped.id).toBe('string');
    expect(mapped.status).toBe('PendingPayment');
    expect(mapped.paymentMethod).toBe('online');
    expect(mapped.items).toHaveLength(1);
  });

  test('submitOrder returns { order, paymentUrl, authority, expiresAt } for nested and flat responses', async () => {
    const item = {
      id: 77,
      name: 'گوشی تست',
      price: 5000000,
      rating: 4.5,
      image: '/placeholder.svg',
      category: 'mobile',
      quantity: 1,
      source: 'api',
      isMock: false,
    };

    // Nested envelope response: { success, data: { order, paymentUrl, authority, expiresAt } }
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          success: true,
          data: {
            order: {
              id: GUID_ORDER_ID,
              orderDate: '2026-12-20T09:00:00Z',
              status: 'PendingPayment',
              totalPrice: 5035000,
              items: [],
            },
            paymentUrl: 'https://gateway.example.com/start/abc',
            authority: 'AUTH-123',
            expiresAt: '2026-12-20T09:15:00Z',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    const nestedResult = await submitOrder({
      userId: 'user-1',
      items: [item],
      shippingAddress: 'تهران',
      paymentMethod: 'online',
      totalPrice: 5035000,
    });

    expect(nestedResult.order.id).toBe(GUID_ORDER_ID);
    expect(nestedResult.paymentUrl).toBe('https://gateway.example.com/start/abc');
    expect(nestedResult.authority).toBe('AUTH-123');
    expect(nestedResult.expiresAt).toBe('2026-12-20T09:15:00Z');

    // Flat order response with top-level gateway fields
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          id: GUID_ORDER_ID,
          orderDate: '2026-12-20T09:00:00Z',
          status: 'cod',
          totalPrice: 5035000,
          paymentMethod: 'cod',
          items: [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    const flatResult = await submitOrder({
      userId: 'user-1',
      items: [item],
      shippingAddress: 'تهران',
      paymentMethod: 'cod',
      totalPrice: 5035000,
    });

    expect(flatResult.order.id).toBe(GUID_ORDER_ID);
    expect(flatResult.order.status).toBe('cod');
    expect(flatResult.paymentUrl).toBeUndefined();
  });

  test('getOrderPaymentStatus and retryOrderPayment call the exact backend endpoints', async () => {
    const calls = [];
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), method: init?.method ?? 'GET' });
      if (String(url).endsWith(`/payments/orders/${encodeURIComponent(GUID_ORDER_ID)}/status`)) {
        return new Response(
          JSON.stringify({
            orderId: GUID_ORDER_ID,
            status: 'Completed',
            trackingCode: '987654321',
            totalPrice: 250000,
            paidAt: '2026-12-20T09:05:00Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (String(url).endsWith(`/payments/orders/${encodeURIComponent(GUID_ORDER_ID)}/retry`)) {
        return new Response(
          JSON.stringify({
            data: {
              orderId: GUID_ORDER_ID,
              paymentUrl: 'https://gateway.example.com/retry/xyz',
              authority: 'AUTH-RETRY',
              expiresAt: '2026-12-20T09:30:00Z',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    };

    const status = await getOrderPaymentStatus(GUID_ORDER_ID);
    expect(status.orderId).toBe(GUID_ORDER_ID);
    expect(status.status).toBe('Completed');
    expect(status.refId).toBe('987654321');
    expect(status.amount).toBe(250000);

    const retry = await retryOrderPayment(GUID_ORDER_ID);
    expect(retry.orderId).toBe(GUID_ORDER_ID);
    expect(retry.paymentUrl).toBe('https://gateway.example.com/retry/xyz');
    expect(retry.authority).toBe('AUTH-RETRY');

    expect(calls).toHaveLength(2);
    expect(calls[0].method).toBe('GET');
    expect(calls[0].url).toContain(`/payments/orders/${GUID_ORDER_ID}/status`);
    expect(calls[1].method).toBe('POST');
    expect(calls[1].url).toContain(`/payments/orders/${GUID_ORDER_ID}/retry`);
  });

  test('status helpers, URL safety, and clearLocalBasket behave properly', () => {
    expect(classifyPaymentState('Completed')).toBe('success');
    expect(classifyPaymentState('cod')).toBe('success');
    expect(classifyPaymentState('PendingPayment')).toBe('pending');
    expect(classifyPaymentState('PaymentFailed')).toBe('failed');
    expect(classifyPaymentState('Cancelled')).toBe('failed');

    expect(isRetryableOrderStatus('PendingPayment')).toBe(true);
    expect(isRetryableOrderStatus('PaymentFailed')).toBe(true);
    expect(isRetryableOrderStatus('Completed')).toBe(false);
    expect(isRetryableOrderStatus('cod')).toBe(false);

    expect(isCodPaymentMethod('cod')).toBe(true);
    expect(isCodPaymentMethod('cash')).toBe(true);
    expect(isCodPaymentMethod('online')).toBe(false);

    expect(getOrderStatusLabel('PendingPayment')).toBe('در انتظار پرداخت');
    expect(getOrderStatusLabel('PaymentFailed')).toBe('پرداخت ناموفق');
    expect(getOrderStatusLabel('Completed')).toBe('پرداخت‌شده');

    expect(isSafePaymentUrl('https://sandbox.zarinpal.com/pg/StartPay/123')).toBe(true);
    expect(isSafePaymentUrl('http://localhost:5000/mock-gateway')).toBe(true);
    expect(isSafePaymentUrl('/mock-gateway')).toBe(true);
    expect(isSafePaymentUrl('//evil.example.com/pay')).toBe(false);
    expect(isSafePaymentUrl('javascript:alert(1)')).toBe(false);
    expect(isSafePaymentUrl('')).toBe(false);

    useBasketStore.setState({
      items: [{ id: 1, name: 'تست', price: 1000, rating: 5, image: '', category: 'a', quantity: 1 }],
    });
    useBasketStore.getState().clearLocalBasket();
    expect(useBasketStore.getState().items).toEqual([]);
  });
});
