"use client";

import { useQuery } from "@tanstack/react-query";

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

type MyOrdersResponse = Omit<PaginatedOrders, "items"> & {
  items: OrderListItem[];
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type MyOrdersFilters = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  statuses?: OrderStatus[];
};

export const myOrdersQueryKey = ["account", "orders"];

async function fetchMyOrders(
  filters: MyOrdersFilters,
): Promise<MyOrdersResponse> {
  const params = new URLSearchParams({
    page: String(filters.page ?? 1),
    limit: String(filters.limit ?? 10),
  });

  if (filters.statuses?.length) {
    params.set("statuses", filters.statuses.join(","));
  } else if (filters.status) {
    params.set("status", filters.status);
  }

  const response = await fetch(`/api/orders?${params.toString()}`);
  const result =
    (await response.json()) as ApiResponse<MyOrdersResponse>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "دریافت سفارش‌ها با مشکل مواجه شد.",
    );
  }

  return result.data;
}

export function useMyOrders(filters: MyOrdersFilters = {}) {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const status = filters.status;
  const statuses = filters.statuses;

  return useQuery({
    queryKey: [...myOrdersQueryKey, { page, limit, status, statuses }],
    queryFn: () => fetchMyOrders({ page, limit, status, statuses }),
  });
}
