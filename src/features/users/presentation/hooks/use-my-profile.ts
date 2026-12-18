"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type MyProfile = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: "ADMIN" | "CUSTOMER";
  createdAt: string;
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
    throw new Error(result.message || "درخواست با مشکل مواجه شد.");
  }

  return result.data;
}

export const myProfileQueryKey = ["account", "profile"] as const;

export function useMyProfile() {
  return useQuery({
    queryKey: myProfileQueryKey,
    queryFn: () => request<MyProfile>("/api/profile"),
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string }) =>
      request<MyProfile>("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: (profile) => {
      queryClient.setQueryData(myProfileQueryKey, profile);
    },
  });
}