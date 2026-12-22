"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export type InventoryLogType =
  | "INCREASE"
  | "DECREASE"
  | "ADJUSTMENT"
  | "RESERVATION"
  | "RELEASE";

export type InventoryLog = {
  id: string;
  type: InventoryLogType;
  quantity: number;
  note: string | null;
  referenceId: string | null;
  createdAt: string;
};

export type Inventory = {
  id: string;
  variantId: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  logs: InventoryLog[];
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
};

type InventoryChangeInput = {
  quantity: number;
  note?: string | null;
  referenceId?: string | null;
};

type InventoryAdjustmentInput = {
  newQuantity: number;
  note?: string | null;
  referenceId?: string | null;
};

class InventoryApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "InventoryApiError";
  }
}

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new InventoryApiError(
      result.message || "خطا در ارتباط با سرور",
      response.status,
      result.code,
    );
  }

  return result.data as T;
}

function jsonOptions(
  method: "POST" | "PATCH",
  body: unknown,
): RequestInit {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
}

const inventoryQueryKey = (variantId: string) => [
  "admin",
  "inventory",
  variantId,
];

const inventoryListQueryKey = ["admin", "inventories"];

function invalidateInventoryQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  variantId: string,
) {
  void queryClient.invalidateQueries({
    queryKey: inventoryQueryKey(variantId),
  });

  void queryClient.invalidateQueries({
    queryKey: inventoryListQueryKey,
  });
}

export type InventoryListItem = {
  variantId: string;
  productName: string;
  variantName: string | null;
  sku: string;
  hasInventory: boolean;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
};

export type InventoryFilters = {
  search?: string;
  lowStockOnly?: boolean;
  page?: number;
  limit?: number;
};

export type PaginatedInventories = {
  items: InventoryListItem[];
  total: number;
};

export function useInventories(filters: InventoryFilters = {}) {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.lowStockOnly) {
    params.set("lowStockOnly", "true");
  }

  if (filters.page !== undefined) {
    params.set("page", String(filters.page));
  }

  if (filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }

  const queryString = params.toString();

  return useQuery({
    queryKey: [...inventoryListQueryKey, filters],
    queryFn: () =>
      request<PaginatedInventories>(
        `/api/inventory${queryString ? `?${queryString}` : ""}`,
      ),
  });
}
export function useInventory(variantId: string | undefined) {
  return useQuery({
    queryKey: inventoryQueryKey(variantId ?? ""),
    queryFn: async () => {
      try {
        return await request<Inventory>(
          `/api/inventory/${variantId}`,
        );
      } catch (error) {
        if (
          error instanceof InventoryApiError &&
          error.status === 404 &&
          error.code === "NOT_FOUND"
        ) {
          return null;
        }

        throw error;
      }
    },
    enabled: Boolean(variantId),
  });
}

export function useAdjustInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      variantId,
      input,
    }: {
      variantId: string;
      input: InventoryAdjustmentInput;
    }) =>
      request<Inventory>(
        `/api/inventory/${variantId}/adjust`,
        jsonOptions("POST", input),
      ),

    onSuccess: (_, variables) =>
      invalidateInventoryQueries(queryClient, variables.variantId),
  });
}

export function useIncreaseInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      variantId,
      input,
    }: {
      variantId: string;
      input: InventoryChangeInput;
    }) =>
      request<Inventory>(
        `/api/inventory/${variantId}/increase`,
        jsonOptions("POST", input),
      ),

    onSuccess: (_, variables) =>
      invalidateInventoryQueries(queryClient, variables.variantId),
  });
}

export function useDecreaseInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      variantId,
      input,
    }: {
      variantId: string;
      input: InventoryChangeInput;
    }) =>
      request<Inventory>(
        `/api/inventory/${variantId}/decrease`,
        jsonOptions("POST", input),
      ),

    onSuccess: (_, variables) =>
      invalidateInventoryQueries(queryClient, variables.variantId),
  });
}

export function useUpdateInventoryThreshold() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      variantId,
      threshold,
    }: {
      variantId: string;
      threshold: number;
    }) =>
      request<Inventory>(
        `/api/inventory/${variantId}/threshold`,
        jsonOptions("PATCH", { threshold }),
      ),

    onSuccess: (_, variables) =>
      invalidateInventoryQueries(queryClient, variables.variantId),
  });
}