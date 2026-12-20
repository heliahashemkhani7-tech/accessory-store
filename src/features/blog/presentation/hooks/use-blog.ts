"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type PostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type BlogTag = {
  id: string;
  name: string;
  slug: string;
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author?: { id: string; name: string | null };
  tags: { tag: BlogTag }[];
};

export type PostInput = {
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  status: PostStatus;
  tagIds: string[];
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

export function useAdminPosts(filters: {
  page: number;
  limit: number;
  search?: string;
  status?: PostStatus | "";
}) {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });

  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);

  return useQuery({
    queryKey: ["admin", "blog", "posts", filters],
    queryFn: () =>
      request<{ items: BlogPost[]; pagination: { totalItems: number; totalPages: number } }>(
        `/api/admin/blog/posts?${params.toString()}`,
      ),
  });
}

export function useAdminTags() {
  return useQuery({
    queryKey: ["admin", "blog", "tags"],
    queryFn: () => request<BlogTag[]>("/api/admin/blog/tags"),
  });
}

export function useAdminPost(id?: string) {
  return useQuery({
    queryKey: ["admin", "blog", "post", id],
    queryFn: () => request<BlogPost>(`/api/admin/blog/posts/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreatePost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: PostInput) =>
      request<BlogPost>("/api/admin/blog/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", "blog", "posts"] }),
  });
}

export function useUpdatePost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PostInput> }) =>
      request<BlogPost>(`/api/admin/blog/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", "blog"] }),
  });
}

export function useDeletePost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      request<BlogPost>(`/api/admin/blog/posts/${id}`, { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", "blog", "posts"] }),
  });
}