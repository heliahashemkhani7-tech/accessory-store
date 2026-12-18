"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { AddressEntity } from "../../domain/entities/address.entity";
import type { CreateAddressSchemaInput } from "../schemas/address.schema";

type AddressApiData = Omit<
  AddressEntity,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "درخواست با مشکل مواجه شد.");
  }

  return result.data;
}

export const addressesQueryKey = ["account", "addresses"] as const;

export function useAddresses() {
  return useQuery({
    queryKey: addressesQueryKey,
    queryFn: () => request<AddressApiData[]>("/api/addresses"),
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAddressSchemaInput) =>
      request<AddressApiData>("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      addressId,
      data,
    }: {
      addressId: string;
      data: CreateAddressSchemaInput;
    }) =>
      request<AddressApiData>(`/api/addresses/${addressId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      request<null>(`/api/addresses/${addressId}`, {
        method: "DELETE",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  });
}

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      request<AddressApiData>(`/api/addresses/${addressId}/default`, {
        method: "PATCH",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  });
}