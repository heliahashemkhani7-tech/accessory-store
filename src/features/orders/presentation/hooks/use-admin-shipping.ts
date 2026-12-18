"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  ShipmentEntity,
  ShippingMethodEntity,
  ShipmentStatus,
} from "@/features/shipping/domain/entities/shipping.entity";

import type {
  CreateShipmentInput,
  UpdateShipmentInput,
} from "@/features/shipping/domain/repositories/shipping.repository";

import {
  adminOrderDetailsQueryKey,
} from "./use-admin-order";

import {
  adminOrdersQueryKey,
} from "./use-admin-orders";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type ShippingMethodApiData = Omit<
  ShippingMethodEntity,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

type ShipmentApiData = Omit<
  ShipmentEntity,
  "createdAt" | "updatedAt" | "shippedAt" | "deliveredAt" | "shippingMethod"
> & {
  createdAt: string;
  updatedAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  shippingMethod: ShippingMethodApiData | null;
};

export const adminShippingMethodsQueryKey = [
  "admin",
  "shipping-methods",
];

async function fetchShippingMethods(): Promise<ShippingMethodApiData[]> {
  const response = await fetch("/api/admin/shipping-methods");
  const result =
    (await response.json()) as ApiResponse<ShippingMethodApiData[]>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "دریافت روش‌های ارسال با مشکل مواجه شد.",
    );
  }

  return result.data;
}

export function useAdminShippingMethods() {
  return useQuery({
    queryKey: adminShippingMethodsQueryKey,
    queryFn: fetchShippingMethods,
  });
}

async function createAdminShipment(
  input: CreateShipmentInput,
): Promise<ShipmentApiData> {
  const { orderId, ...body } = input;

  const response = await fetch(
    `/api/admin/orders/${orderId}/shipment`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  const result =
    (await response.json()) as ApiResponse<ShipmentApiData>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "ایجاد مرسوله با مشکل مواجه شد.",
    );
  }

  return result.data;
}

async function updateAdminShipment(
  input: Omit<UpdateShipmentInput, "orderId" | "changedById"> & { orderId: string },
): Promise<ShipmentApiData> {
  const { orderId, ...body } = input;

  const response = await fetch(
    `/api/admin/orders/${orderId}/shipment`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  const result =
    (await response.json()) as ApiResponse<ShipmentApiData>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "به‌روزرسانی مرسوله با مشکل مواجه شد.",
    );
  }

  return result.data;
}

function useInvalidateAdminOrder(orderId: string) {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: adminOrderDetailsQueryKey(orderId),
      }),
      queryClient.invalidateQueries({
        queryKey: adminOrdersQueryKey,
      }),
    ]);
  };
}

export function useCreateAdminShipment(orderId: string) {
  const invalidate = useInvalidateAdminOrder(orderId);

  return useMutation({
    mutationFn: (input: Omit<CreateShipmentInput, "orderId">) =>
      createAdminShipment({ orderId, ...input }),
    onSuccess: invalidate,
  });
}

export function useUpdateAdminShipment(orderId: string) {
  const invalidate = useInvalidateAdminOrder(orderId);

  return useMutation({
    mutationFn: (
      input: Omit<UpdateShipmentInput, "orderId" | "changedById">,
    ) => updateAdminShipment({ orderId, ...input }),
    onSuccess: invalidate,
  });
}

export type AdminShipmentStatus = ShipmentStatus;
