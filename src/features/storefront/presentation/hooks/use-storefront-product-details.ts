"use client";

import { useQuery } from "@tanstack/react-query";

export type StorefrontProductDetails = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  preparationMinDays: number;
  preparationMaxDays: number;
  specifications: {
    id: string;
    name: string;
    value: string;
    sortOrder: number;
  }[];
  category: {
    id: string;
    name: string;
    slug: string;
    sizeGuide: {
      title: string;
      description: string | null;
      instructions: string | null;
      imageUrl: string | null;
      columns: {
        key: string;
        label: string;
        unit?: string | null;
      }[];
      rows: Record<string, string>[];
    } | null;
  };
  brand: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    logo: string | null;
  } | null;
  images: {
    id: string;
    url: string;
    thumbnailUrl: string | null;
    alt: string;
    isPrimary: boolean;
    sortOrder: number;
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
  variants: {
    id: string;
    sku: string;
    name: string;
    price: number;
    regularPrice: number;
    compareAtPrice: number | null;
    hasDiscount: boolean;
    discountStartsAt: string | null;
    discountEndsAt: string | null;
    availableQuantity: number;
    inStock: boolean;
    attributes: {
      attributeId: string;
      attributeName: string;
      attributeSlug: string;
      valueId: string;
      value: string;
      valueSlug: string;
    }[];
  }[];
  inStock: boolean;
  priceRange: {
    min: number;
    max: number;
  };
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

async function fetchProductDetails(
  slug: string,
): Promise<StorefrontProductDetails> {
  const response = await fetch(
    `/api/storefront/products/${encodeURIComponent(slug)}`,
  );

  const result =
    (await response.json()) as ApiResponse<StorefrontProductDetails>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "خطا در دریافت اطلاعات محصول",
    );
  }

  return result.data;
}

export function useStorefrontProductDetails(slug: string) {
  return useQuery({
    queryKey: ["storefront", "product-details", slug],
    queryFn: () => fetchProductDetails(slug),
    enabled: Boolean(slug),
  });
}
