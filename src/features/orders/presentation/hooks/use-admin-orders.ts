"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  OrderEntity,
  OrderStatus,
  PaginatedOrders,
} from "../../domain/entities/order.entity";

type OrderListItem = Omit<
  OrderEntity,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

type AdminOrdersResponse = Omit<PaginatedOrders, "items"> & {
  items: OrderListItem[];
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type AdminOrdersFilters = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  search?: string;
};

export type AdminOrderStatusInput = {
  orderId: string;
  status: Exclude<OrderStatus, "SHIPPED" | "DELIVERED">;
};

export const adminOrdersQueryKey = ["admin", "orders"];

async function fetchAdminOrders(
  filters: AdminOrdersFilters,
): Promise<AdminOrdersResponse> {
  const params = new URLSearchParams({
    page: String(filters.page ?? 1),
    limit: String(filters.limit ?? 10),
  });

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  const response = await fetch(`/api/admin/orders?${params.toString()}`);
  const result =
    (await response.json()) as ApiResponse<AdminOrdersResponse>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "دریافت سفارش‌ها با مشکل مواجه شد.",
    );
  }

  return result.data;
}

async function updateAdminOrderStatus(
  input: AdminOrderStatusInput,
): Promise<OrderEntity> {
  const response = await fetch(
    `/api/admin/orders/${input.orderId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: input.status }),
    },
  );

  const result =
    (await response.json()) as ApiResponse<OrderEntity>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "تغییر وضعیت سفارش با مشکل مواجه شد.",
    );
  }

  return result.data;
}

export function useAdminOrders(filters: AdminOrdersFilters = {}) {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const status = filters.status;
  const search = filters.search ?? "";

  return useQuery({
    queryKey: [
      ...adminOrdersQueryKey,
      { page, limit, status, search },
    ],
    queryFn: () =>
      fetchAdminOrders({ page, limit, status, search }),
  });
}

export function useUpdateAdminOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminOrderStatus,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminOrdersQueryKey,
      });
    },
  });
}
