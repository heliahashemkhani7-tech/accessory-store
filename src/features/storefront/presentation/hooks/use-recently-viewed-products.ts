"use client";

import { useEffect, useState } from "react";

export type RecentlyViewedProduct = {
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
};

const STORAGE_KEY = "gemma:recently-viewed-products";
const UPDATED_EVENT = "gemma:recently-viewed-updated";
const MAX_ITEMS = 8;

function readRecentlyViewed(): RecentlyViewedProduct[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is RecentlyViewedProduct =>
        Boolean(
          item &&
          typeof item.id === "string" &&
          typeof item.slug === "string" &&
          typeof item.name === "string",
        ),
    ).slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function recordRecentlyViewedProduct(
  product: RecentlyViewedProduct,
) {
  try {
    const current = readRecentlyViewed();
    const updated = [
      product,
      ...current.filter((item) => item.id !== product.id),
    ].slice(0, MAX_ITEMS);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(UPDATED_EVENT));
  } catch {
    // Storage may be unavailable.
  }
}

export function useRecentlyViewedProducts() {
  const [products, setProducts] = useState<RecentlyViewedProduct[]>([]);

  useEffect(() => {
    const sync = () => setProducts(readRecentlyViewed());

    sync();
    window.addEventListener(UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return products;
}