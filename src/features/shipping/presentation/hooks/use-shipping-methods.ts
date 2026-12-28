"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { ShippingMethodEntity } from "@/features/shipping/domain/entities/shipping.entity";

type ShippingMethod = Omit<
  ShippingMethodEntity,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

type ShippingMethodInput = {
  name: string;
  description: string | null;
  baseCost: number;
  deliveryMinDays: number;
  deliveryMaxDays: number;
  isActive: boolean;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export const shippingMethodsQueryKey = ["admin", "shipping-methods"];

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "عملیات با مشکل مواجه شد.");
  }

  return result.data;
}

async function fetchMethods() {
  return request<ShippingMethod[]>("/api/admin/shipping-methods");
}

export function useShippingMethods() {
  return useQuery({
    queryKey: shippingMethodsQueryKey,
    queryFn: fetchMethods,
  });
}

export function useCreateShippingMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ShippingMethodInput) =>
      request<ShippingMethod>("/api/admin/shipping-methods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: shippingMethodsQueryKey }),
  });
}

export function useUpdateShippingMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<ShippingMethodInput>;
    }) =>
      request<ShippingMethod>(
        `/api/admin/shipping-methods/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: shippingMethodsQueryKey }),
  });
}

export type { ShippingMethod, ShippingMethodInput };
