"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  UserDetails,
  UserListItem,
  UserRole,
} from "../../domain/entities/user.entity";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type AdminUser = Omit<UserListItem, "createdAt"> & {
  createdAt: string;
};

export type AdminUserDetails = Omit<
  UserDetails,
  "createdAt" | "updatedAt" | "recentOrders"
> & {
  createdAt: string;
  updatedAt: string;
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    createdAt: string;
  }[];
};

export type AdminUsersResponse = {
  items: AdminUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type AdminUsersFilters = {
  search?: string;
  role?: UserRole;
  page: number;
  limit: number;
};

export const adminUsersQueryKey = ["admin", "users"] as const;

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

export function useAdminUsers(filters: AdminUsersFilters) {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.role) {
    params.set("role", filters.role);
  }

  return useQuery({
    queryKey: [...adminUsersQueryKey, filters],
    queryFn: () =>
      request<AdminUsersResponse>(
        `/api/admin/users?${params.toString()}`,
      ),
  });
}

export function useAdminUserDetails(id: string | null) {
  return useQuery({
    queryKey: [...adminUsersQueryKey, "details", id],
    queryFn: () =>
      request<AdminUserDetails>(`/api/admin/users/${id}`),
    enabled: Boolean(id),
  });
}

export function useChangeAdminUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      role,
    }: {
      userId: string;
      role: UserRole;
    }) =>
      request<AdminUserDetails>(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      }),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: adminUsersQueryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: [
            ...adminUsersQueryKey,
            "details",
            variables.userId,
          ],
        }),
      ]);
    },
  });
}