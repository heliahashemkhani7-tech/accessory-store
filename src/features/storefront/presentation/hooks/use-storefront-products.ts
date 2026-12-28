"use client";

import { useQuery } from "@tanstack/react-query";

export type StorefrontProduct = {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  brand: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
  } | null;
  image: {
    url: string;
    alt: string;
  } | null;
  price: number;
  compareAtPrice: number | null;
  hasDiscount: boolean;
  inStock: boolean;
  badges?: string[];
  variants: {
    id: string;
    sku: string;
    name: string | null;
    price: number;
    regularPrice: number;
    compareAtPrice: number | null;
    hasDiscount: boolean;
    availableQuantity: number;
    attributes: {
      attributeId: string;
      attributeName: string;
      attributeSlug: string;
      valueId: string;
      value: string;
      valueSlug: string;
    }[];
    attributeValueIds: {
      attributeId: string;
      valueId: string;
    }[];
  }[];
  attributes: {
    id: string;
    name: string;
    slug: string;
    values: {
      id: string;
      value: string;
      slug: string;
      variantIds: string[];
    }[];
  }[];
};

export type StorefrontProductFilters = {
  search?: string;
  category?: string;
  brandId?: string;
  minPrice?: number;
  maxPrice?: number;
  attributeValueIds?: string[];
  inStock?: boolean;
  hasDiscount?: boolean;
  sortBy?: "newest" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
};

export type StorefrontProductsResult = {
  items: StorefrontProduct[];
  attributes: StorefrontAttribute[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type StorefrontCategory = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
};

export type StorefrontBrand = {
  id: string;
  name: string;
  slug: string;
  categoryIds: string[];
};

export type StorefrontAttribute = {
  id: string;
  name: string;
  slug: string;
  values: {
    id: string;
    value: string;
    slug: string;
  }[];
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
    throw new Error(result.message || "خطا در دریافت اطلاعات از سرور");
  }

  return result.data;
}

function buildQuery(filters: StorefrontProductFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (key === "attributeValueIds" && Array.isArray(value)) {
      if (value.length > 0) {
        params.set(key, value.join(","));
      }
      return;
    }

    params.set(key, String(value));
  });

  return params.toString();
}

export function useStorefrontProducts(
  filters: StorefrontProductFilters = {},
) {
  const queryString = buildQuery(filters);

  return useQuery({
    queryKey: ["storefront", "products", filters],
    queryFn: () =>
      request<StorefrontProductsResult>(
        `/api/storefront/products${queryString ? `?${queryString}` : ""}`,
      ),
  });
}

export function useStorefrontCategories() {
  return useQuery({
    queryKey: ["storefront", "categories"],
    queryFn: () => request<StorefrontCategory[]>("/api/categories"),
  });
}

export function useStorefrontBrands() {
  return useQuery({
    queryKey: ["storefront", "brands"],
    queryFn: () => request<StorefrontBrand[]>("/api/brands"),
  });
}

export function useStorefrontAttributes() {
  return useQuery({
    queryKey: ["storefront", "attributes"],
    queryFn: () => request<StorefrontAttribute[]>("/api/attributes"),
  });
}
