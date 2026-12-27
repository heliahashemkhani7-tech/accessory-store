"use client";

import { useQuery } from "@tanstack/react-query";
import { useRecentlyViewedProducts } from "./use-recently-viewed-products";

export type PersonalizedProduct = {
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
  image: { url: string; alt: string } | null;
  price: number;
  compareAtPrice: number | null;
  hasDiscount: boolean;
  inStock: boolean;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export function usePersonalizedRecommendations() {
  const recentlyViewed = useRecentlyViewedProducts();
  const viewedIds = recentlyViewed.map((product) => product.id).slice(0, 8);

  return useQuery({
    queryKey: ["storefront", "personalized-recommendations", viewedIds],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (viewedIds.length) params.set("viewed", viewedIds.join(","));

      const response = await fetch(
        `/api/storefront/recommendations?${params.toString()}`,
      );
      const result = (await response.json()) as ApiResponse<
        PersonalizedProduct[]
      >;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "دریافت پیشنهادهای شخصی‌سازی‌شده ناموفق بود.",
        );
      }

      return result.data;
    },
    staleTime: 60_000,
  });
}
