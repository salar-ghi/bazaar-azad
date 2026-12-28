import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { ApiError } from '../lib/api';
import { formatBasketErrorMessage, useBasketStore } from './basketStore';

const sampleExistingProduct = {
  id: 1010,
  name: 'مودم فیبر نوری',
  price: 2_500_000,
  image: '/img/modem.jpg',
  category: 'electronics',
  description: '',
  rating: 4.5,
  inStock: true,
};

const sampleAddedProduct = {
  id: 2020,
  name: 'گوشی پرچمدار',
  price: 45_000_000,
  image: '/img/phone.jpg',
  category: 'mobile',
  description: '',
  rating: 4.9,
  inStock: true,
};

describe('basketStore error parsing and optimistic rollback guard', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    useBasketStore.setState({
      items: [{ ...sampleExistingProduct, quantity: 2 }],
      isLoading: false,
      isMutating: false,
      isMerging: false,
      error: null,
      ownerId: 'guest-test',
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test('formatBasketErrorMessage translates backend ApiErrorResponse details cleanly', () => {
    expect(
      formatBasketErrorMessage(
        new ApiError('Not enough stock', {
          statusCode: 400,
          errorCode: 'INSUFFICIENT_STOCK',
          serverMessage: 'Not enough stock',
        }),
      ),
    ).toBe('موجودی این کالا در انبار کافی نیست.');

    expect(
      formatBasketErrorMessage(
        new ApiError('حداکثر تعداد مجاز برای این کالا ۲ عدد است.', {
          statusCode: 400,
          errorCode: 'MAX_QTY',
          serverMessage: 'حداکثر تعداد مجاز برای این کالا ۲ عدد است.',
        }),
      ),
    ).toBe('حداکثر تعداد مجاز برای این کالا ۲ عدد است.');

    expect(
      formatBasketErrorMessage(
        new ApiError('Product not found', {
          statusCode: 404,
          errorCode: 'PRODUCT_NOT_FOUND',
          serverMessage: 'Product not found',
        }),
      ),
    ).toBe('محصول مورد نظر یافت نشد یا در حال حاضر ناموجود است.');
  });

  test('preserves previous basket items instead of clearing to [] when addItem POST fails', async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          statusCode: 400,
          errorCode: 'INSUFFICIENT_STOCK',
          message: 'Insufficient stock for requested quantity',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );

    await expect(
      useBasketStore.getState().addItem(sampleAddedProduct, 1),
    ).rejects.toThrow();

    const state = useBasketStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe(sampleExistingProduct.id);
    expect(state.items[0].quantity).toBe(2);
    expect(state.error).toBe('موجودی این کالا در انبار کافی نیست.');
  });
});
