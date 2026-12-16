"use client";

import { useQuery } from "@tanstack/react-query";

import type { OrderDetails } from "../../domain/repositories/order.repository";
import type { ShipmentEntity } from "@/features/shipping/domain/entities/shipping.entity";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type OrderDetailsData = Omit<
  OrderDetails,
  "createdAt" | "updatedAt" | "payments"
> & {
  createdAt: string;
  updatedAt: string;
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
  shipment: ShipmentApiData | null;
};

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

export const orderDetailsQueryKey = (orderId: string) => [
  "account",
  "orders",
  orderId,
];

async function fetchOrderDetails(
  orderId: string,
): Promise<OrderDetailsData> {
  const response = await fetch(`/api/orders/${orderId}`);
  const result =
    (await response.json()) as ApiResponse<OrderDetailsData>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "دریافت جزئیات سفارش با مشکل مواجه شد.",
    );
  }

  return result.data;
}

export function useOrderDetails(orderId: string) {
  return useQuery({
    queryKey: orderDetailsQueryKey(orderId),
    queryFn: () => fetchOrderDetails(orderId),
    enabled: Boolean(orderId),
  });
}