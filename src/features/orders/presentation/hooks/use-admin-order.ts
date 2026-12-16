"use client";

import { useQuery } from "@tanstack/react-query";

import type { OrderDetails } from "../../domain/repositories/order.repository";
import type { ShipmentEntity } from "@/features/shipping/domain/entities/shipping.entity";

type ShipmentApiData = Omit<
  ShipmentEntity,
  "createdAt" | "updatedAt" | "shippedAt" | "deliveredAt" | "shippingMethod"
> & {
  createdAt: string;
  updatedAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  shippingMethod: Omit<
    NonNullable<ShipmentEntity["shippingMethod"]>,
    "createdAt" | "updatedAt"
  > & {
    createdAt: string;
    updatedAt: string;
  } | null;
};
type AdminOrderDetails = Omit<
  OrderDetails,
  "createdAt" | "updatedAt" | "payments"
> & {
  createdAt: string;
  updatedAt: string;
  shipment: ShipmentApiData | null;
  payments: Array<
    Omit<
      OrderDetails["payments"][number],
      "createdAt" | "paidAt" | "transactions"
    > & {
      createdAt: string;
      paidAt: string | null;
      transactions: Array<
        Omit<
          OrderDetails["payments"][number]["transactions"][number],
          "createdAt"
        > & {
          createdAt: string;
        }
      >;
    }
  >;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export const adminOrderDetailsQueryKey = (orderId: string) => [
  "admin",
  "orders",
  "details",
  orderId,
];

async function fetchAdminOrder(
  orderId: string,
): Promise<AdminOrderDetails> {
  const response = await fetch(`/api/admin/orders/${orderId}`);
  const result =
    (await response.json()) as ApiResponse<AdminOrderDetails>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "دریافت جزئیات سفارش با مشکل مواجه شد.",
    );
  }

  return result.data;
}

export function useAdminOrder(orderId: string) {
  return useQuery({
    queryKey: adminOrderDetailsQueryKey(orderId),
    queryFn: () => fetchAdminOrder(orderId),
    enabled: Boolean(orderId),
  });
}