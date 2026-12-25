"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Setting = {
  id: string;
  key: string;
  value: unknown;
  description: string | null;
  updatedAt: string;
};

export type SettingInput = {
  key: string;
  value: string;
  description: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "ارتباط با سرور با مشکل مواجه شد.");
  }

  return result.data;
}

export const settingsQueryKey = ["admin", "settings"] as const;

export function useSettings() {
  return useQuery({
    queryKey: settingsQueryKey,
    queryFn: () => request<Setting[]>("/api/admin/settings"),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: SettingInput[]) =>
      request<Setting[]>("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      }),
    onSuccess: (settings) => {
      queryClient.setQueryData(settingsQueryKey, settings);
      queryClient.invalidateQueries({ queryKey: ["public-settings"] });
    },
  });
}
