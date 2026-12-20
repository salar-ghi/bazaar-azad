import {
  createOrder,
  fetchOrderById,
  fetchOrderPaymentStatus,
  fetchOrdersByUserId,
  postRetryOrderPayment,
  type ApiCheckoutResponse,
  type ApiOrder,
  type ApiOrderPaymentStatus,
  type ApiRetryPaymentResponse,
  type CreateOrderRequest,
} from '@/lib/api';
import { toImageSrc } from '@/lib/base64';
import { isMockProduct } from '@/lib/mock-guard';
import type { BasketItem } from '@/lib/services/basketService';
import type { UserOrder } from '@/store/userStore';

export interface SubmitOrderResult {
  order: UserOrder;
  paymentUrl?: string;
  authority?: string;
  expiresAt?: string;
}

export interface OrderPaymentStatusResult {
  orderId: string;
  status: string;
  refId?: string;
  authority?: string;
  amount?: number;
  orderDate?: string;
  paidAt?: string;
  expiresAt?: string;
  paymentMethod?: string;
  reason?: string;
  paymentUrl?: string;
}

export interface RetryOrderPaymentResult {
  orderId: string;
  paymentUrl?: string;
  authority?: string;
  expiresAt?: string;
  status?: string;
  message?: string;
}

export type CanonicalPaymentState = 'success' | 'pending' | 'failed';

export function isSafePaymentUrl(url?: string | null): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function classifyPaymentState(status?: string | null): CanonicalPaymentState {
  const normalized = String(status ?? '').trim().toLowerCase();
  if (
    normalized === 'completed' ||
    normalized === 'paid' ||
    normalized === 'succeeded' ||
    normalized === 'success' ||
    normalized === 'verified' ||
    normalized === 'cod' ||
    normalized === 'cashondelivery' ||
    normalized === 'cash_on_delivery' ||
    normalized === 'processing' ||
    normalized === 'shipped' ||
    normalized === 'delivered'
  ) {
    return 'success';
  }
  if (
    normalized === 'pendingpayment' ||
    normalized === 'pending_payment' ||
    normalized === 'pending' ||
    normalized === 'awaitingpayment' ||
    normalized === 'awaiting_payment' ||
    normalized === 'processingpayment'
  ) {
    return 'pending';
  }
  if (
    normalized === 'paymentfailed' ||
    normalized === 'payment_failed' ||
    normalized === 'failed' ||
    normalized === 'cancelled' ||
    normalized === 'canceled' ||
    normalized === 'expired' ||
    normalized === 'rejected'
  ) {
    return 'failed';
  }
  return 'pending';
}

export function isRetryableOrderStatus(status?: string | null): boolean {
  const normalized = String(status ?? '').trim().toLowerCase();
  return (
    normalized === 'pendingpayment' ||
    normalized === 'pending_payment' ||
    normalized === 'paymentfailed' ||
    normalized === 'payment_failed'
  );
}

export function isCodPaymentMethod(method?: string | null): boolean {
  const normalized = String(method ?? '').trim().toLowerCase();
  return (
    normalized === 'cod' ||
    normalized === 'cash' ||
    normalized === 'cashondelivery' ||
    normalized === 'cash_on_delivery'
  );
}

export function getOrderStatusLabel(status?: string | null): string {
  switch (String(status ?? '').trim().toLowerCase()) {
    case 'pendingpayment':
    case 'pending_payment':
      return 'در انتظار پرداخت';
    case 'paymentfailed':
    case 'payment_failed':
      return 'پرداخت ناموفق';
    case 'completed':
    case 'paid':
    case 'succeeded':
    case 'verified':
      return 'پرداخت‌شده';
    case 'cod':
    case 'cashondelivery':
    case 'cash_on_delivery':
      return 'پرداخت در محل';
    case 'pending':
      return 'در انتظار تأیید';
    case 'processing':
      return 'در حال پردازش';
    case 'shipped':
      return 'ارسال شده';
    case 'delivered':
      return 'تحویل شده';
    case 'cancelled':
    case 'canceled':
      return 'لغو شده';
    default:
      return status ? String(status) : 'نامشخص';
  }
}

export function mapApiOrder(order: ApiOrder): UserOrder {
  return {
    id: order.id != null ? String(order.id) : '',
    orderDate: order.orderDate ?? '',
    status: (order.status ?? 'pending') as UserOrder['status'],
    totalPrice: Number(order.totalPrice ?? 0),
    paymentMethod: order.paymentMethod,
    refId: order.refId ?? undefined,
    paymentUrl: order.paymentUrl ?? undefined,
    authority: order.authority ?? undefined,
    expiresAt: order.expiresAt ?? undefined,
    items: (order.items ?? []).map((item: any) => ({
      id: Number(item.id ?? item.productId),
      productId: Number(item.productId ?? item.product?.id),
      name: String(item.productName ?? item.name ?? item.product?.name ?? ''),
      image: toImageSrc(
        item.imageBase64 ??
          item.imageUrl ??
          item.product?.coverImage ??
          item.product?.imageBase64 ??
          item.product?.imageUrl,
      ),
      price: Number(item.price ?? item.unitPrice ?? item.product?.price ?? 0),
      quantity: Number(item.quantity ?? 0),
    })),
  };
}

function normalizeCheckoutResponse(
  raw: ApiCheckoutResponse,
  fallback: { totalPrice: number; paymentMethod?: string },
): SubmitOrderResult {
  const apiOrder: ApiOrder = raw?.order
    ? raw.order
    : {
        id: raw?.id ?? '',
        userId: raw?.userId,
        orderDate: raw?.orderDate ?? new Date().toISOString(),
        status: raw?.status ?? 'PendingPayment',
        totalPrice: Number(raw?.totalPrice ?? fallback.totalPrice),
        items: raw?.items ?? [],
        shippingAddress: raw?.shippingAddress,
        paymentMethod: raw?.paymentMethod ?? fallback.paymentMethod,
        paymentUrl: raw?.paymentUrl ?? undefined,
        authority: raw?.authority ?? undefined,
        refId: raw?.refId ?? undefined,
        expiresAt: raw?.expiresAt ?? undefined,
      };

  const paymentUrl = (raw?.paymentUrl ?? apiOrder.paymentUrl) || undefined;
  const authority = (raw?.authority ?? apiOrder.authority) || undefined;
  const expiresAt = (raw?.expiresAt ?? apiOrder.expiresAt) || undefined;

  return {
    order: mapApiOrder({
      ...apiOrder,
      paymentUrl,
      authority,
      expiresAt,
    }),
    paymentUrl,
    authority,
    expiresAt,
  };
}

function normalizePaymentStatusResponse(
  orderId: string | number,
  raw: ApiOrderPaymentStatus,
): OrderPaymentStatusResult {
  const resolvedStatus = String(
    raw?.status ?? raw?.paymentStatus ?? raw?.orderStatus ?? 'PendingPayment',
  );
  return {
    orderId: raw?.orderId != null ? String(raw.orderId) : String(orderId),
    status: resolvedStatus,
    refId: (raw?.refId ?? raw?.trackingCode) || undefined,
    authority: raw?.authority || undefined,
    amount:
      raw?.amount != null
        ? Number(raw.amount)
        : raw?.totalPrice != null
          ? Number(raw.totalPrice)
          : undefined,
    orderDate: (raw?.orderDate ?? raw?.createdAt) || undefined,
    paidAt: raw?.paidAt || undefined,
    expiresAt: raw?.expiresAt || undefined,
    paymentMethod: raw?.paymentMethod || undefined,
    reason: (raw?.reason ?? raw?.failureReason ?? raw?.message) || undefined,
    paymentUrl: raw?.paymentUrl || undefined,
  };
}

function normalizeRetryResponse(
  orderId: string | number,
  raw: ApiRetryPaymentResponse,
): RetryOrderPaymentResult {
  return {
    orderId: raw?.orderId != null ? String(raw.orderId) : String(orderId),
    paymentUrl: raw?.paymentUrl || undefined,
    authority: raw?.authority || undefined,
    expiresAt: raw?.expiresAt || undefined,
    status: raw?.status || undefined,
    message: raw?.message || undefined,
  };
}

export async function loadUserOrders(
  userId: string | number,
  signal?: AbortSignal,
): Promise<UserOrder[]> {
  const orders = await fetchOrdersByUserId(userId, signal);
  return orders.map(mapApiOrder);
}

export async function loadOrder(
  id: string | number,
  signal?: AbortSignal,
): Promise<UserOrder> {
  return mapApiOrder(await fetchOrderById(id, signal));
}

export async function getOrderPaymentStatus(
  orderId: string | number,
  signal?: AbortSignal,
): Promise<OrderPaymentStatusResult> {
  const raw = await fetchOrderPaymentStatus(orderId, signal);
  return normalizePaymentStatusResponse(orderId, raw);
}

export async function retryOrderPayment(
  orderId: string | number,
  signal?: AbortSignal,
): Promise<RetryOrderPaymentResult> {
  const raw = await postRetryOrderPayment(orderId, signal);
  return normalizeRetryResponse(orderId, raw);
}

export async function submitOrder(params: {
  userId: string | number;
  items: BasketItem[];
  shippingAddress?: string;
  paymentMethod?: string;
  discountCode?: string;
  totalPrice?: number;
  signal?: AbortSignal;
}): Promise<SubmitOrderResult> {
  if (!params.items.length) {
    throw new Error('سبد خرید خالی است.');
  }
  const mockItem = params.items.find((item) => isMockProduct(item));
  if (mockItem) {
    throw new Error(
      `محصول آزمایشی یا نامعتبر (شناسه ${String(mockItem.id)}) امکان ثبت سفارش ندارد.`,
    );
  }
  const computedTotal =
    params.totalPrice ??
    params.items.reduce(
      (sum, item) =>
        sum + (item.discountPrice ?? item.unitPrice ?? item.price) * item.quantity,
      0,
    );
  const trimmedDiscountCode = params.discountCode?.trim();
  const payload: CreateOrderRequest = {
    userId: params.userId,
    items: params.items.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
      price: item.discountPrice ?? item.unitPrice ?? item.price,
    })),
    totalPrice: computedTotal,
    shippingAddress: params.shippingAddress,
    paymentMethod: params.paymentMethod,
    ...(trimmedDiscountCode ? { discountCode: trimmedDiscountCode } : {}),
  };
  const response = await createOrder(payload, params.signal);
  return normalizeCheckoutResponse(response, {
    totalPrice: computedTotal,
    paymentMethod: params.paymentMethod,
  });
}
