"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  preparationMinDays: number;
  preparationMaxDays: number;
  status: ProductStatus;
  categoryId: string;
  brandId: string | null;
  badges: string[];
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = {
  name: string;
  slug: string;
  description?: string | null;
  preparationMinDays: number;
  preparationMaxDays: number;
  status?: ProductStatus;
  categoryId: string;
  brandId?: string | null;
  badges?: string[];
};

export type ProductFilters = {
  search?: string;
  categoryId?: string;
  brandId?: string;
  status?: ProductStatus;
  minPrice?: number;
  maxPrice?: number;
  attributeValueIds?: string[];
  inStock?: boolean;
  sortBy?: "newest" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
};

export type PaginatedProducts = {
  items: Product[];
  total: number;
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

function buildProductQuery(filters: ProductFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (key === "attributeValueIds" && Array.isArray(value)) {
      if (value.length > 0) {
        params.set(key, value.join(","));
      }
      return;
    }

    params.set(key, String(value));
  });

  return params.toString();
}

export function useProducts(filters: ProductFilters = {}) {
  const queryString = buildProductQuery(filters);

  return useQuery({
    queryKey: ["admin", "products", filters],
    queryFn: () =>
      request<PaginatedProducts>(
        `/api/admin/products${queryString ? `?${queryString}` : ""}`,
      ),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProductInput) =>
      request<Product>("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["admin", "products"],
      }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<ProductInput>;
    }) =>
      request<Product>(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["admin", "products"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin", "products", variables.id],
      });
    },
  });
}

export function useArchiveProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<null>(`/api/products/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["admin", "products"],
      }),
  });
}
// دریافت جزئیات محصول برای پنل مدیریت
export function useProductById(id: string | undefined) {
  return useQuery({
    queryKey: ["admin", "products", id],
    queryFn: () =>
      request<Product>(`/api/admin/products/${id}`),
    enabled: Boolean(id),
  });
}