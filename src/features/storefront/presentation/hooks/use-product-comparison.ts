"use client";

import { useCallback, useEffect, useState } from "react";

export type ComparisonSelection = {
  id: string;
  slug: string;
};

const STORAGE_KEY = "gemma:product-comparison";
const EVENT_NAME = "gemma:product-comparison-updated";
const MAX_ITEMS = 4;

function readItems(): ComparisonSelection[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is ComparisonSelection =>
          typeof item?.id === "string" &&
          typeof item?.slug === "string",
      )
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

function saveItems(items: ComparisonSelection[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function useProductComparison() {
  const [items, setItems] = useState<ComparisonSelection[]>([]);

  useEffect(() => {
    const sync = () => setItems(readItems());

    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((product: ComparisonSelection) => {
    const current = readItems();
    const exists = current.some((item) => item.id === product.id);

    if (exists) {
      saveItems(current.filter((item) => item.id !== product.id));
      return "removed" as const;
    }

    if (current.length >= MAX_ITEMS) {
      return "limit" as const;
    }

    saveItems([...current, product]);
    return "added" as const;
  }, []);

  const remove = useCallback((id: string) => {
    saveItems(readItems().filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => {
    saveItems([]);
  }, []);

  return {
    items,
    toggle,
    remove,
    clear,
    maxItems: MAX_ITEMS,
  };
}