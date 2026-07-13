import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelOrder,
  createOrder,
  fetchAllOrders,
  fetchOrderById,
  fetchOrdersByUserId,
  updateOrderStatus,
  type ApiOrder,
  type CreateOrderRequest,
} from "@/lib/api";

/**
 * Order service hooks. All endpoints live under `/api/Order/orders`
 * and are automatically authenticated via the Bearer token stored by
 * `@/lib/auth` (see `apiFetch` in `@/lib/api`).
 */

export function useOrders() {
  return useQuery<ApiOrder[]>({
    queryKey: ["orders"],
    queryFn: ({ signal }) => fetchAllOrders(signal),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useOrder(id: number | string | undefined) {
  return useQuery<ApiOrder>({
    queryKey: ["order", String(id)],
    enabled: id !== undefined && id !== "",
    queryFn: ({ signal }) => fetchOrderById(id!, signal),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useOrdersByUser(userId: number | string | undefined) {
  return useQuery<ApiOrder[]>({
    queryKey: ["orders", "user", String(userId)],
    enabled: userId !== undefined && userId !== "",
    queryFn: ({ signal }) => fetchOrdersByUserId(userId!, signal),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (order: CreateOrderRequest) => createOrder(order),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      updateOrderStatus(id, status),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["order", String(vars.id)] });
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => cancelOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}
