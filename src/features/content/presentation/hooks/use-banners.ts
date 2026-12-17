"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export type Banner = {
  id: string;
  title: string | null;
  subtitle: string | null;
  image: string;
  mediaId: string | null;
  link: string | null;
  isActive: boolean;
  sortOrder: number;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BannerInput = {
  title: string | null;
  subtitle: string | null;
  image: string;
  mediaId: string | null;
  link: string | null;
  isActive: boolean;
  sortOrder: number;
  startsAt: string | null;
  endsAt: string | null;
};

export type CreateBannerInput = Omit<BannerInput, "mediaId"> & {
  mediaId: string;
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

export function useBanners() {
  return useQuery({
    queryKey: ["admin", "banners"],
    queryFn: () => request<Banner[]>("/api/admin/banners"),
  });
}

export function useUploadBannerImage() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "banners");
      formData.append("alt", file.name);

      return request<{
        url: string;
        fileId: string;
        mediaId: string;
      }>("/api/admin/media", {
        method: "POST",
        body: formData,
      });
    },
  });
}

export function useDeleteMedia() {
  return useMutation({
    mutationFn: (fileId: string) =>
      request<null>("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId }),
      }),
  });
}

export function useCreateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateBannerInput) =>
      request<Banner>("/api/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] }),
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<BannerInput> }) =>
      request<Banner>(`/api/admin/banners/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] }),
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<null>(`/api/admin/banners/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] }),
  });
}
