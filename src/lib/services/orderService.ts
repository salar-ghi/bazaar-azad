import {
  createOrder,
  fetchOrderById,
  fetchOrdersByUserId,
  type ApiOrder,
  type CreateOrderRequest,
} from '@/lib/api';
import { toImageSrc } from '@/lib/base64';
import { isMockProduct } from '@/lib/mock-guard';
import type { BasketItem } from '@/lib/services/basketService';
import type { UserOrder } from '@/store/userStore';

export function mapApiOrder(order: ApiOrder): UserOrder {
  return {
    id: Number(order.id),
    orderDate: order.orderDate,
    status: order.status as UserOrder['status'],
    totalPrice: Number(order.totalPrice ?? 0),
    items: (order.items ?? []).map((item: any) => ({
      id: Number(item.id ?? item.productId),
      productId: Number(item.productId ?? item.product?.id),
      name: String(item.productName ?? item.name ?? item.product?.name ?? ''),
      image: toImageSrc(item.imageBase64 ?? item.imageUrl ?? item.product?.coverImage ?? item.product?.imageBase64 ?? item.product?.imageUrl),
      price: Number(item.price ?? item.unitPrice ?? item.product?.price ?? 0),
      quantity: Number(item.quantity ?? 0),
    })),
  };
}

export async function loadUserOrders(userId: string | number, signal?: AbortSignal): Promise<UserOrder[]> {
  const orders = await fetchOrdersByUserId(userId, signal);
  return orders.map(mapApiOrder);
}

export async function loadOrder(id: string | number, signal?: AbortSignal): Promise<UserOrder> {
  return mapApiOrder(await fetchOrderById(id, signal));
}

export async function submitOrder(params: {
  userId: string | number;
  items: BasketItem[];
  shippingAddress?: string;
  paymentMethod?: string;
  totalPrice?: number;
  signal?: AbortSignal;
}): Promise<UserOrder> {
  if (!params.items.length) {
    throw new Error('سبد خرید خالی است.');
  }
  const mockItem = params.items.find((item) => isMockProduct(item));
  if (mockItem) {
    throw new Error(`محصول آزمایشی یا نامعتبر (شناسه ${String(mockItem.id)}) امکان ثبت سفارش ندارد.`);
  }
  const payload: CreateOrderRequest = {
    userId: params.userId,
    items: params.items.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
      price: item.discountPrice ?? item.unitPrice ?? item.price,
    })),
    totalPrice: params.totalPrice ?? params.items.reduce((sum, item) => sum + (item.discountPrice ?? item.unitPrice ?? item.price) * item.quantity, 0),
    shippingAddress: params.shippingAddress,
    paymentMethod: params.paymentMethod,
  };
  return mapApiOrder(await createOrder(payload, params.signal));
}
