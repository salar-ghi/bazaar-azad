export const FREE_SHIPPING_THRESHOLD_TOMAN = 10_000_000;

export interface ShippingOption {
  id: 'standard' | 'tipax';
  title: string;
  desc: string;
  price: number;
  etaDays: string;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: 'standard',
    title: 'پست معمولی',
    desc: 'ارسال سراسری • تحویل بین ۳ تا ۷ روز کاری',
    price: 180_000,
    etaDays: '۳ تا ۷ روز کاری',
  },
  {
    id: 'tipax',
    title: 'پست تیپاکس',
    desc: 'ارسال با تیپاکس • تحویل بین ۳ تا ۷ روز کاری',
    price: 210_000,
    etaDays: '۳ تا ۷ روز کاری',
  },
];

export function calculateShippingCost(
  subtotalAfterDiscount: number,
  methodId: string,
): { cost: number; isFree: boolean; remainingForFree: number } {
  const safeSubtotal =
    typeof subtotalAfterDiscount === 'number' && Number.isFinite(subtotalAfterDiscount)
      ? Math.max(0, subtotalAfterDiscount)
      : 0;
  const isFree = safeSubtotal >= FREE_SHIPPING_THRESHOLD_TOMAN;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_TOMAN - safeSubtotal);
  const selectedOption =
    SHIPPING_OPTIONS.find((option) => option.id === methodId) ?? SHIPPING_OPTIONS[0];

  return {
    cost: isFree ? 0 : selectedOption.price,
    isFree,
    remainingForFree,
  };
}
