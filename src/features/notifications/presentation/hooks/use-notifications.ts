"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type NotificationItem = {
  id: string;
  type: "ORDER" | "PAYMENT" | "SHIPPING" | "DISCOUNT" | "STOCK" | "SYSTEM";
  title: string;
  message: string;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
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

export const notificationsQueryKey = ["account", "notifications"] as const;
export const unreadNotificationsQueryKey = [
  "account",
  "notifications",
  "unread-count",
] as const;

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: unreadNotificationsQueryKey,
    queryFn: () =>
      request<{ count: number }>("/api/notifications/unread-count"),
    refetchInterval: 60_000,
  });
}

export function useNotifications(enabled: boolean) {
  return useQuery({
    queryKey: notificationsQueryKey,
    queryFn: () =>
      request<{ items: NotificationItem[]; total: number }>(
        "/api/notifications?page=1&pageSize=10",
      ),
    enabled,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<NotificationItem>(`/api/notifications/${id}/read`, {
        method: "PATCH",
      }),
    onSuccess: () => {
      toast.success("اعلان به‌عنوان خوانده‌شده علامت‌گذاری شد.");
      queryClient.invalidateQueries({
        queryKey: notificationsQueryKey,
      });
      queryClient.invalidateQueries({
        queryKey: unreadNotificationsQueryKey,
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "علامت‌گذاری اعلان با مشکل مواجه شد.",
      );
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      request<{ updatedCount: number }>("/api/notifications/read-all", {
        method: "PATCH",
      }),
    onSuccess: () => {
      toast.success("همه اعلان‌ها خوانده شدند.");
      queryClient.invalidateQueries({
        queryKey: notificationsQueryKey,
      });
      queryClient.invalidateQueries({
        queryKey: unreadNotificationsQueryKey,
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "خواندن همه اعلان‌ها با مشکل مواجه شد.",
      );
    },
  });
}
export type NotificationPreferences = {
  orderUpdates: boolean;
  paymentUpdates: boolean;
  shippingUpdates: boolean;
  promotions: boolean;
  stockUpdates: boolean;
};

export const notificationPreferencesQueryKey = [
  "account",
  "notifications",
  "preferences",
] as const;

export function useNotificationPreferences() {
  return useQuery({
    queryKey: notificationPreferencesQueryKey,
    queryFn: () =>
      request<NotificationPreferences>("/api/notifications/preferences"),
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences: Partial<NotificationPreferences>) =>
      request<NotificationPreferences>("/api/notifications/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preferences),
      }),
    onSuccess: (preferences) => {
      queryClient.setQueryData(
        notificationPreferencesQueryKey,
        preferences,
      );
    },
  });
}