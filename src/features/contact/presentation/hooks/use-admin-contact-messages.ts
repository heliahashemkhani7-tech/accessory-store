"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type ContactMessageStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "ANSWERED"
  | "CLOSED";

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export const contactMessagesQueryKey = ["admin", "contact-messages"];

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "ارتباط با سرور با مشکل مواجه شد.",
    );
  }

  return result.data;
}

export function useAdminContactMessages(status?: ContactMessageStatus) {
  return useQuery({
    queryKey: [...contactMessagesQueryKey, status ?? "ALL"],
    queryFn: () => {
      const params = new URLSearchParams();
      if (status) params.set("status", status);

      const query = params.toString();
      return request<ContactMessage[]>(
        `/api/admin/contact-messages${query ? `?${query}` : ""}`,
      );
    },
  });
}

export function useUpdateAdminContactMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: {
        status?: ContactMessageStatus;
        adminNote?: string | null;
      };
    }) =>
      request<ContactMessage>(`/api/admin/contact-messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: contactMessagesQueryKey,
      });
    },
  });
}

export function useDeleteAdminContactMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<ContactMessage>(`/api/admin/contact-messages/${id}`, {
        method: "DELETE",
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: contactMessagesQueryKey,
      });
    },
  });
}