"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  mediaId: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CategoryInput = {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  mediaId?: string | null;
  parentId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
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
    throw new Error(result.message || "خطا در ارتباط با سرور");
  }

  return result.data;
}

const jsonOptions = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

function invalidateCategories(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
  queryClient.invalidateQueries({ queryKey: ["store-categories"] });
}

export function useCategories() {
  return useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => request<Category[]>("/api/admin/categories"),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CategoryInput) =>
      request<Category>(
        "/api/admin/categories",
        jsonOptions("POST", input),
      ),
    onSuccess: () => invalidateCategories(queryClient),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<CategoryInput>;
    }) =>
      request<Category>(
        `/api/admin/categories/${id}`,
        jsonOptions("PATCH", input),
      ),
    onSuccess: () => invalidateCategories(queryClient),
  });
}

export function useDeactivateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<Category>(`/api/admin/categories/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => invalidateCategories(queryClient),
  });
}