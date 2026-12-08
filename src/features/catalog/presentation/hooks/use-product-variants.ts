"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  CreateVariantSchemaInput,
  UpdateVariantSchemaInput,
} from "@/features/catalog/presentation/schemas/product-variant.schema";

export type ProductVariantAttribute = {
  attributeValueId: string;
  value: string;
  attributeId: string;
  attributeName: string;
};

export type ProductVariant = {
  id: string;
  productId: string;
  sku: string;
  name: string | null;
  price: number;
  compareAtPrice: number | null;
  discountPrice: number | null;
  discountStartsAt: string | null;
  discountEndsAt: string | null;
  discountIsActive: boolean;
  isActive: boolean;
  attributes: ProductVariantAttribute[];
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
    throw new Error(result.message || "خطا در ارتباط با سرور");
  }

  return result.data;
}

function jsonOptions(method: "POST" | "PATCH", body: unknown): RequestInit {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
}

const variantQueryKey = (productId: string) => [
  "admin",
  "product-variants",
  productId,
];

export function useProductVariants(productId: string | undefined) {
  return useQuery({
    queryKey: variantQueryKey(productId ?? ""),
    queryFn: () =>
      request<ProductVariant[]>(
        `/api/admin/products/${productId}/variants`,
      ),
    enabled: Boolean(productId),
  });
}

export function useCreateProductVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      input,
    }: {
      productId: string;
      input: Omit<CreateVariantSchemaInput, "productId">;
    }) =>
      request<ProductVariant>(
        `/api/products/${productId}/variants`,
        jsonOptions("POST", input),
      ),

    onSuccess: (_, variables) =>
      queryClient.invalidateQueries({
        queryKey: variantQueryKey(variables.productId),
      }),
  });
}

export function useUpdateProductVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      variantId,
      input,
    }: {
      productId: string;
      variantId: string;
      input: UpdateVariantSchemaInput;
    }) =>
      request<ProductVariant>(
        `/api/products/${productId}/variants/${variantId}`,
        jsonOptions("PATCH", input),
      ),

    onSuccess: (_, variables) =>
      queryClient.invalidateQueries({
        queryKey: variantQueryKey(variables.productId),
      }),
  });
}

export function useDeactivateProductVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      variantId,
    }: {
      productId: string;
      variantId: string;
    }) =>
      request<null>(
        `/api/products/${productId}/variants/${variantId}`,
        { method: "DELETE" },
      ),

    onSuccess: (_, variables) =>
      queryClient.invalidateQueries({
        queryKey: variantQueryKey(variables.productId),
      }),
  });
}