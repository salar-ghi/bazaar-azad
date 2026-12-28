export const FREE_SHIPPING_THRESHOLD_TOMAN = 15_000_000;

export interface ShippingOption {
  id: 'standard' | 'tipax';
  title: string;
  desc: string;
  price: number;
  etaDays: string;
  isFreightCollect?: boolean;
  priceLabel?: string;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: 'standard',
    title: 'پست',
    desc: 'ارسال سراسری • تحویل بین ۳ تا ۷ روز کاری',
    price: 220_000,
    etaDays: '۳ تا ۷ روز کاری',
  },
  {
    id: 'tipax',
    title: 'تیپاکس',
    desc: 'هزینه ارسال هنگام تحویل به مامور تیپاکس پرداخت می‌شود • تحویل ۳ تا ۷ روز کاری',
    price: 0,
    etaDays: '۳ تا ۷ روز کاری',
    isFreightCollect: true,
    priceLabel: 'پس کرایه',
  },
];

export function calculateShippingCost(
  subtotalAfterDiscount: number,
  methodId: string,
): {
  cost: number;
  isFree: boolean;
  isFreightCollect: boolean;
  remainingForFree: number;
} {
  const safeSubtotal =
    typeof subtotalAfterDiscount === 'number' && Number.isFinite(subtotalAfterDiscount)
      ? Math.max(0, subtotalAfterDiscount)
      : 0;
  const selectedOption =
    SHIPPING_OPTIONS.find((option) => option.id === methodId) ?? SHIPPING_OPTIONS[0];
  const isFreightCollect = Boolean(selectedOption.isFreightCollect);
  const isFree = !isFreightCollect && safeSubtotal >= FREE_SHIPPING_THRESHOLD_TOMAN;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_TOMAN - safeSubtotal);

  return {
    cost: isFreightCollect ? 0 : isFree ? 0 : selectedOption.price,
    isFree,
    isFreightCollect,
    remainingForFree,
  };
}
