"use client";

import { useQuery } from "@tanstack/react-query";

export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductBrand = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  website: string | null;
  isActive: boolean;
  categoryIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type ProductAttributeValue = {
  id: string;
  attributeId: string;
  value: string;
  slug: string;
};

export type ProductAttribute = {
  id: string;
  name: string;
  slug: string;
  categoryIds: string[];
  values: ProductAttributeValue[];
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "خطا در دریافت اطلاعات");
  }

  return result.data;
}

export function useProductFormData() {
  return useQuery({
    queryKey: ["admin", "product-form-data"],
    queryFn: async () => {
      const [categories, brands, attributes] = await Promise.all([
        request<ProductCategory[]>("/api/admin/categories"),
        request<ProductBrand[]>("/api/admin/brands"),
        request<ProductAttribute[]>("/api/admin/attributes"),
      ]);

      return {
        categories,
        brands,
        attributes,
      };
    },
  });
}