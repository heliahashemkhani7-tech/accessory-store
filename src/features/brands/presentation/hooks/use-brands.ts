"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Brand = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  mediaId: string | null;
  website: string | null;
  isActive: boolean;
  categoryIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type BrandInput = {
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  mediaId?: string | null;
  website?: string | null;
  isActive?: boolean;
  categoryIds?: string[];
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type UploadedBrandMedia = {
  fileId: string;
  mediaId: string;
  url: string;
  thumbnailUrl: string;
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

const jsonOptions = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

function invalidateBrands(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
  queryClient.invalidateQueries({ queryKey: ["store-brands"] });
}

export function useBrands() {
  return useQuery({
    queryKey: ["admin", "brands"],
    queryFn: () => request<Brand[]>("/api/admin/brands"),
  });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BrandInput) =>
      request<Brand>("/api/admin/brands", jsonOptions("POST", input)),
    onSuccess: () => invalidateBrands(queryClient),
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<BrandInput> }) =>
      request<Brand>(`/api/admin/brands/${id}`, jsonOptions("PATCH", input)),
    onSuccess: () => invalidateBrands(queryClient),
  });
}

export function useDeactivateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<Brand>(`/api/admin/brands/${id}`, { method: "DELETE" }),
    onSuccess: () => invalidateBrands(queryClient),
  });
}

export async function uploadBrandLogo(
  file: File,
  alt: string,
): Promise<UploadedBrandMedia> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "brands");
  formData.append("alt", alt);

  return request<UploadedBrandMedia>("/api/admin/media", {
    method: "POST",
    body: formData,
  });
}

export function useUploadBrandLogo() {
  return useMutation({
    mutationFn: ({ file, alt }: { file: File; alt: string }) =>
      uploadBrandLogo(file, alt),
  });
}
