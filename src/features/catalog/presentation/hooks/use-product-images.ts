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

export type UploadedMedia = {
  fileId: string;
  mediaId: string;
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

export async function uploadMediaFile(
  file: File,
  alt: string,
): Promise<UploadedMedia> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "products");
  formData.append("alt", alt);

  return request<UploadedMedia>("/api/admin/media", {
    method: "POST",
    body: formData,
  });
}

export async function attachProductImage(
  productId: string,
  uploaded: UploadedMedia,
  alt: string,
): Promise<ProductImage> {
  return request<ProductImage>(`/api/products/${productId}/images`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileId: uploaded.fileId,
      mediaId: uploaded.mediaId,
      url: uploaded.url,
      thumbnailUrl: uploaded.thumbnailUrl,
      alt: alt.trim() || null,
    }),
  });
}

export async function deleteUploadedMedia(fileId: string): Promise<void> {
  await request<null>("/api/admin/media", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileId }),
  });
}

export async function uploadProductImage(
  productId: string,
  file: File,
  alt: string,
): Promise<ProductImage> {
  const uploaded = await uploadMediaFile(file, alt);

  try {
    return await attachProductImage(productId, uploaded, alt);
  } catch (error) {
    try {
      await deleteUploadedMedia(uploaded.fileId);
    } catch {
      // Best-effort cleanup of an uploaded file.
    }

    throw error;
  }
}

export function useUploadProductImage(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, alt }: { file: File; alt: string }) =>
      uploadProductImage(productId, file, alt),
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
