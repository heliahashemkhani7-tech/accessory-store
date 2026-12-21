"use client";

import { useMutation } from "@tanstack/react-query";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type CreateSystemNotificationInput = {
  title: string;
  message: string;
  includeAdmins: boolean;
};

type CreateSystemNotificationResult = {
  recipientCount: number;
};

async function createSystemNotification(
  input: CreateSystemNotificationInput,
): Promise<CreateSystemNotificationResult> {
  const response = await fetch("/api/admin/notifications", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const result =
    (await response.json()) as ApiResponse<CreateSystemNotificationResult>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "ارسال اعلان با مشکل مواجه شد.");
  }

  return result.data;
}

export function useCreateSystemNotification() {
  return useMutation({
    mutationFn: createSystemNotification,
  });
}