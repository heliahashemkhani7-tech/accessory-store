"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type AttributeValue = {
  id: string;
  attributeId: string;
  value: string;
  slug: string;
};

export type Attribute = {
  id: string;
  name: string;
  slug: string;
  categoryIds: string[];
  values: AttributeValue[];
  createdAt: string;
  updatedAt: string;
};

export type AttributeInput = {
  name: string;
  slug: string;
  categoryIds?: string[];
};

export type AttributeValueInput = {
  value: string;
  slug: string;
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

const jsonOptions = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

function invalidateAttributes(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: ["admin", "attributes"] });
  queryClient.invalidateQueries({ queryKey: ["admin", "product-form-data"] });
}

export function useAttributes() {
  return useQuery({
    queryKey: ["admin", "attributes"],
    queryFn: () => request<Attribute[]>("/api/admin/attributes"),
  });
}

export function useCreateAttribute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AttributeInput) =>
      request<Attribute>(
        "/api/admin/attributes",
        jsonOptions("POST", input),
      ),
    onSuccess: () => invalidateAttributes(queryClient),
  });
}

export function useUpdateAttribute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<AttributeInput>;
    }) =>
      request<Attribute>(
        `/api/admin/attributes/${id}`,
        jsonOptions("PATCH", input),
      ),
    onSuccess: () => invalidateAttributes(queryClient),
  });
}

export function useDeleteAttribute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request<null>(`/api/admin/attributes/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => invalidateAttributes(queryClient),
  });
}

export function useCreateAttributeValue(attributeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AttributeValueInput) =>
      request<AttributeValue>(
        `/api/admin/attributes/${attributeId}/values`,
        jsonOptions("POST", input),
      ),
    onSuccess: () => invalidateAttributes(queryClient),
  });
}

export function useUpdateAttributeValue(attributeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      valueId,
      input,
    }: {
      valueId: string;
      input: Partial<AttributeValueInput>;
    }) =>
      request<AttributeValue>(
        `/api/admin/attributes/${attributeId}/values/${valueId}`,
        jsonOptions("PATCH", input),
      ),
    onSuccess: () => invalidateAttributes(queryClient),
  });
}

export function useDeleteAttributeValue(attributeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (valueId: string) =>
      request<null>(
        `/api/admin/attributes/${attributeId}/values/${valueId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => invalidateAttributes(queryClient),
  });
}