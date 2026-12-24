"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export type ProductSpecification = {
  id: string;
  productId: string;
  name: string;
  value: string;
  sortOrder: number;
};

export type ProductSpecificationInput = {
  name: string;
  value: string;
  sortOrder: number;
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

export function useProductSpecifications(productId: string | undefined) {
  return useQuery({
    queryKey: ["admin", "products", productId, "specifications"],
    queryFn: () =>
      request<ProductSpecification[]>(
        `/api/products/${productId}/specifications`,
      ),
    enabled: Boolean(productId),
  });
}

export function useReplaceProductSpecifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      productId,
      specifications,
    }: {
      productId: string;
      specifications: ProductSpecificationInput[];
    }) =>
      request<ProductSpecification[]>(
        `/api/products/${productId}/specifications`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ specifications }),
        },
      ),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin",
          "products",
          variables.productId,
          "specifications",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin", "products"],
      });
    },
  });
}