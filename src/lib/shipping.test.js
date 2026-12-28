import { describe, expect, test } from 'bun:test';
import {
  FREE_SHIPPING_THRESHOLD_TOMAN,
  SHIPPING_OPTIONS,
  calculateShippingCost,
} from './shipping';

describe('shipping rules & delivery methods', () => {
  test('uses 15M Toman threshold, 220k پست option, and freight-collect تیپاکس option', () => {
    expect(FREE_SHIPPING_THRESHOLD_TOMAN).toBe(15_000_000);

    const post = SHIPPING_OPTIONS.find((o) => o.id === 'standard');
    const tipax = SHIPPING_OPTIONS.find((o) => o.id === 'tipax');

    expect(post).toMatchObject({
      id: 'standard',
      title: 'پست',
      price: 220_000,
      etaDays: '۳ تا ۷ روز کاری',
    });
    expect(tipax).toMatchObject({
      id: 'tipax',
      title: 'تیپاکس',
      price: 0,
      isFreightCollect: true,
      priceLabel: 'پس کرایه',
    });
  });

  test('charges 220k for پست below 15M and free at/above 15M', () => {
    const below = calculateShippingCost(14_999_000, 'standard');
    expect(below).toEqual({
      cost: 220_000,
      isFree: false,
      isFreightCollect: false,
      remainingForFree: 1_000,
    });

    const atThreshold = calculateShippingCost(15_000_000, 'standard');
    expect(atThreshold).toEqual({
      cost: 0,
      isFree: true,
      isFreightCollect: false,
      remainingForFree: 0,
    });
  });

  test('keeps تیپاکس as freight-collect with zero online payable shipping cost', () => {
    const below = calculateShippingCost(2_000_000, 'tipax');
    expect(below.cost).toBe(0);
    expect(below.isFree).toBe(false);
    expect(below.isFreightCollect).toBe(true);

    const above = calculateShippingCost(20_000_000, 'tipax');
    expect(above.cost).toBe(0);
    expect(above.isFree).toBe(false);
    expect(above.isFreightCollect).toBe(true);
  });
});
