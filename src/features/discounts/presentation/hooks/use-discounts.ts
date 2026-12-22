"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT";

export type Discount = {
  id: string;
  name: string;
  description: string | null;
  type: DiscountType;
  value: number;
  minOrderAmount: number | null;
  maxDiscountAmount: number | null;
  usageLimit: number | null;
  perUserLimit: number | null;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  couponCount: number;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
};

export type Coupon = {
  id: string;
  discountId: string;
  code: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DiscountInput = {
  name: string;
  description?: string | null;
  type: DiscountType;
  value: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  startsAt: string;
  endsAt: string;
  isActive?: boolean;
};

export type CouponInput = {
  code: string;
  isActive?: boolean;
};

export type DiscountFilters = {
  search?: string;
  type?: DiscountType;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export type PaginatedDiscounts = {
  items: Discount[];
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
    throw new Error(result.message || "ارتباط با سرور با مشکل مواجه شد.");
  }

  return result.data;
}

function buildQuery(filters: DiscountFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    params.set(key, String(value));
  });

  return params.toString();
}

const discountKeys = {
  all: ["admin", "discounts"] as const,
  lists: () => [...discountKeys.all, "list"] as const,
  list: (filters: DiscountFilters) =>
    [...discountKeys.lists(), filters] as const,
  detail: (id: string) => [...discountKeys.all, "detail", id] as const,
  coupons: (id: string) =>
    [...discountKeys.all, "coupons", id] as const,
};

export function useDiscounts(filters: DiscountFilters = {}) {
  const queryString = buildQuery(filters);

  return useQuery({
    queryKey: discountKeys.list(filters),
    queryFn: () =>
      request<PaginatedDiscounts>(
        `/api/admin/discounts${queryString ? `?${queryString}` : ""}`,
      ),
  });
}

export function useDiscountById(id: string | undefined) {
  return useQuery({
    queryKey: discountKeys.detail(id ?? ""),
    queryFn: () =>
      request<Discount>(`/api/admin/discounts/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DiscountInput) =>
      request<Discount>("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: discountKeys.all,
      }),
  });
}

export function useUpdateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<DiscountInput>;
    }) =>
      request<Discount>(`/api/admin/discounts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: discountKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: discountKeys.detail(variables.id),
      });
    },
  });
}

export function useDeactivateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<{ id: string }>(`/api/admin/discounts/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: discountKeys.all,
      }),
  });
}

export function useCoupons(discountId: string | undefined) {
  return useQuery({
    queryKey: discountKeys.coupons(discountId ?? ""),
    queryFn: () =>
      request<Coupon[]>(
        `/api/admin/discounts/${discountId}/coupons`,
      ),
    enabled: Boolean(discountId),
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      discountId,
      input,
    }: {
      discountId: string;
      input: CouponInput;
    }) =>
      request<Coupon>(
        `/api/admin/discounts/${discountId}/coupons`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      ),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: discountKeys.coupons(variables.discountId),
      });

      queryClient.invalidateQueries({
        queryKey: discountKeys.all,
      });
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      discountId,
      couponId,
      input,
    }: {
      discountId: string;
      couponId: string;
      input: Partial<CouponInput>;
    }) =>
      request<Coupon>(
        `/api/admin/discounts/${discountId}/coupons/${couponId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      ),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: discountKeys.coupons(variables.discountId),
      });
    },
  });
}

export function useDeactivateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      discountId,
      couponId,
    }: {
      discountId: string;
      couponId: string;
    }) =>
      request<{ id: string }>(
        `/api/admin/discounts/${discountId}/coupons/${couponId}`,
        { method: "DELETE" },
      ),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: discountKeys.coupons(variables.discountId),
      });
    },
  });
}