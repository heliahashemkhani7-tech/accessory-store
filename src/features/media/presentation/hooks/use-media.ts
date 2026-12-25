"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type MediaItem = {
  id: string;
  uploadedById: string | null;
  fileName: string;
  storageKey: string;
  url: string;
  mimeType: string;
  size: number;
  alt: string | null;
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
    throw new Error(result.message || "ارتباط با سرور با مشکل مواجه شد.");
  }

  return result.data;
}

const mediaKey = ["admin", "media"] as const;

export function useMedia(search: string) {
  return useQuery({
    queryKey: [...mediaKey, search],
    queryFn: () =>
      request<MediaItem[]>(
        `/api/admin/media${search ? `?search=${encodeURIComponent(search)}` : ""}`,
      ),
  });
}

export function useUploadMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      folder,
      alt,
    }: {
      file: File;
      folder: string;
      alt: string;
    }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append("alt", alt);

      return request<unknown>("/api/admin/media", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mediaKey }),
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) =>
      request<null>("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mediaKey }),
  });
}