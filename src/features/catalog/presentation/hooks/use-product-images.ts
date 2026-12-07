"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type ProductImage = {
  id: string;
  productId: string;
  fileId: string | null;
  url: string;
  thumbnailUrl: string | null;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
};

type UploadedMedia = {
  fileId: string;
  url: string;
  thumbnailUrl: string;
};

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Server request failed.");
  }

  return result.data;
}

const imagesKey = (id: string) => ["admin", "products", id, "images"];

export function useProductImages(productId: string) {
  return useQuery({
    queryKey: imagesKey(productId),
    queryFn: () =>
      request<ProductImage[]>(`/api/admin/products/${productId}/images`),
    enabled: Boolean(productId),
  });
}

export function useUploadProductImage(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, alt }: { file: File; alt: string }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");
      formData.append("alt", alt);

      const uploaded = await request<UploadedMedia>("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      try {
        return await request<ProductImage>(
          `/api/products/${productId}/images`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileId: uploaded.fileId,
              url: uploaded.url,
              thumbnailUrl: uploaded.thumbnailUrl,
              alt: alt.trim() || null,
            }),
          },
        );
      } catch (error) {
        try {
          await request<null>("/api/admin/media", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileId: uploaded.fileId }),
          });
        } catch {
          // Best-effort cleanup of an uploaded file.
        }

        throw error;
      }
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: imagesKey(productId) }),
  });
}

export function useUpdateProductImage(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      imageId,
      input,
    }: {
      imageId: string;
      input: {
        alt?: string | null;
        sortOrder?: number;
        isPrimary?: boolean;
      };
    }) =>
      request<ProductImage>(
        `/api/products/${productId}/images/${imageId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: imagesKey(productId) }),
  });
}

export function useReorderProductImages(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { imageId: string; targetImageId: string }) =>
      request<null>(`/api/admin/products/${productId}/images/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: imagesKey(productId) }),
  });
}

export function useDeleteProductImage(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (imageId: string) =>
      request<null>(`/api/products/${productId}/images/${imageId}`, {
        method: "DELETE",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: imagesKey(productId) }),
  });
}