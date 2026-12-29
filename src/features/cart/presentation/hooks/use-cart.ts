"use client";

import { useEffect, useMemo } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import type {
  CartEntity,
  CartItemEntity,
} from "../../domain/entities/cart.entity";
import {
  addGuestCartItem,
  clearGuestCart,
  getGuestCart,
  saveGuestCartSnapshot,
  removeGuestCartItem,
  subscribeToGuestCommerce,
  updateGuestCartItem,
} from "@/shared/storage/guest-commerce-storage";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type GuestProductDetails = {
  id: string;
  name: string;
  slug: string;
  preparationMinDays: number;
  preparationMaxDays: number;
  images: {
    url: string;
    thumbnailUrl: string | null;
    alt: string;
    isPrimary: boolean;
  }[];
  variants: {
    id: string;
    sku: string;
    name: string;
    price: number;
    regularPrice: number;
    compareAtPrice: number | null;
    hasDiscount: boolean;
    availableQuantity: number;
    inStock: boolean;
  }[];
};

export const cartQueryKey = ["cart"];

async function requestCart(
  url: string,
  init?: RequestInit,
): Promise<CartEntity> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<CartEntity>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "دریافت اطلاعات سبد خرید انجام نشد.");
  }

  return result.data;
}

async function fetchProductDetails(
  slug: string,
): Promise<GuestProductDetails> {
  const response = await fetch(
    `/api/storefront/products/${encodeURIComponent(slug)}`,
  );

  const result =
    (await response.json()) as ApiResponse<GuestProductDetails>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "دریافت اطلاعات محصول انجام نشد.");
  }

  return result.data;
}

function createUnavailableItem(
  variantId: string,
  productSlug: string,
  quantity: number,
): CartItemEntity {
  const now = new Date();

  return {
    id: variantId,
    variantId,
    productId: productSlug,
    productSlug,
    productName: productSlug,
    preparationMinDays: 1,
    preparationMaxDays: 2,
    productImage: null,
    variantName: null,
    sku: "—",
    price: 0,
    compareAtPrice: null,
    hasActiveDirectDiscount: false,
    quantity,
    subtotal: 0,
    availableQuantity: 0,
    isAvailable: false,
    createdAt: now,
    updatedAt: now,
  };
}

async function fetchGuestCart(): Promise<CartEntity> {
  const guestItems = getGuestCart();

  if (guestItems.length === 0) {
    const now = new Date();

    return {
      id: "guest-cart",
      userId: "guest",
      items: [],
      totalItems: 0,
      totalPrice: 0,
      createdAt: now,
      updatedAt: now,
    };
  }

  const uniqueSlugs = [
    ...new Set(guestItems.map((item) => item.productSlug)),
  ];

  const products = await Promise.all(
    uniqueSlugs.map(async (slug) => {
      try {
        return [slug, await fetchProductDetails(slug)] as const;
      } catch {
        return [slug, null] as const;
      }
    }),
  );

  const productsBySlug = new Map(products);

  const items = guestItems.map((guestItem): CartItemEntity => {
    const product = productsBySlug.get(guestItem.productSlug);

    if (!product) {
      return createUnavailableItem(
        guestItem.variantId,
        guestItem.productSlug,
        guestItem.quantity,
      );
    }

    const variant = product.variants.find(
      (item) => item.id === guestItem.variantId,
    );

    if (!variant) {
      return createUnavailableItem(
        guestItem.variantId,
        guestItem.productSlug,
        guestItem.quantity,
      );
    }

    const hasActiveDiscount =
      variant.hasDiscount && variant.price < variant.regularPrice;

    const image =
      product.images.find((item) => item.isPrimary) ?? product.images[0];

    const now = new Date();

    return {
      id: variant.id,
      variantId: variant.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      preparationMinDays: product.preparationMinDays,
      preparationMaxDays: product.preparationMaxDays,
      productImage: image
        ? {
            url: image.url,
            thumbnailUrl: image.thumbnailUrl,
            alt: image.alt || product.name,
          }
        : null,
      variantName: variant.name,
      sku: variant.sku,
      price: variant.price,
      compareAtPrice: hasActiveDiscount
        ? variant.regularPrice
        : variant.compareAtPrice,
      hasActiveDirectDiscount: hasActiveDiscount,
      quantity: guestItem.quantity,
      subtotal: variant.price * guestItem.quantity,
      availableQuantity: variant.availableQuantity,
      isAvailable:
        variant.inStock &&
        variant.availableQuantity >= guestItem.quantity,
      createdAt: now,
      updatedAt: now,
    };
  });

  const now = new Date();

  return {
    id: "guest-cart",
    userId: "guest",
    items,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    totalPrice: items.reduce((total, item) => total + item.subtotal, 0),
    createdAt: now,
    updatedAt: now,
  };
}

async function fetchCart(isAuthenticated: boolean) {
  return isAuthenticated ? requestCart("/api/cart") : fetchGuestCart();
}

export function useCart(isAuthenticated: boolean, userId?: string) {
  const queryClient = useQueryClient();

  if (isAuthenticated && !userId) {
    throw new Error("شناسه کاربر برای دریافت سبد خرید الزامی است.");
  }

  const queryKey = useMemo(
    () =>
      isAuthenticated
        ? [...cartQueryKey, "account", userId]
        : [...cartQueryKey, "guest"],
    [isAuthenticated, userId],
  );

  const cartQuery = useQuery({
    queryKey,
    queryFn: () => fetchCart(isAuthenticated),
  });

  useEffect(() => {
    if (isAuthenticated) return;

    return subscribeToGuestCommerce(() => {
      void queryClient.invalidateQueries({ queryKey });
    });
  }, [isAuthenticated, queryClient, queryKey]);

  const addMutation = useMutation({
    mutationFn: async ({
      variantId,
      productSlug,
      quantity,
    }: {
      variantId: string;
      productSlug: string;
      quantity: number;
    }) => {
      if (isAuthenticated) {
        return requestCart("/api/cart/items", {
          method: "POST",
          body: JSON.stringify({ variantId, quantity }),
        });
      }

      addGuestCartItem({ variantId, productSlug, quantity });
      return fetchGuestCart();
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKey, cart);
      toast.success("محصول به سبد خرید اضافه شد.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "افزودن محصول به سبد خرید انجام نشد.",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      itemId,
      quantity,
    }: {
      itemId: string;
      quantity: number;
    }) => {
      if (isAuthenticated) {
        return requestCart(
          `/api/cart/items/${encodeURIComponent(itemId)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ quantity }),
          },
        );
      }

      updateGuestCartItem(itemId, quantity);
      return fetchGuestCart();
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKey, cart);
      toast.success("تعداد محصول به‌روزرسانی شد.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "تغییر تعداد محصول انجام نشد.",
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (itemId: string) => {
      if (isAuthenticated) {
        return requestCart(
          `/api/cart/items/${encodeURIComponent(itemId)}`,
          { method: "DELETE" },
        );
      }

      removeGuestCartItem(itemId);
      return fetchGuestCart();
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKey, cart);
      toast.success("محصول از سبد خرید حذف شد.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "حذف محصول از سبد خرید انجام نشد.",
      );
    },
  });


  const saveCartMutation = useMutation({
    mutationFn: async () => {
      if (isAuthenticated) {
        const response = await fetch("/api/cart/saved", {
          method: "POST",
        });

        const result = (await response.json()) as ApiResponse<unknown>;

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Saving cart failed.");
        }

        return requestCart("/api/cart");
      }

      saveGuestCartSnapshot(getGuestCart());
      clearGuestCart();
      return fetchGuestCart();
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKey, cart);
      toast.success("سبد خرید ذخیره شد و برای خرید بعدی خالی شد.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "ذخیره سبد خرید انجام نشد.",
      );
    },
  });
  const clearMutation = useMutation({
    mutationFn: async () => {
      if (isAuthenticated) {
        return requestCart("/api/cart");
      }

      clearGuestCart();
      return fetchGuestCart();
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKey, cart);
      toast.success("سبد خرید خالی شد.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "خالی‌کردن سبد خرید انجام نشد.",
      );
    },
  });

  return {
    cartQuery,
    addItem: addMutation.mutate,
    updateItem: updateMutation.mutate,
    removeItem: removeMutation.mutate,
    clearCart: clearMutation.mutate,
    saveCart: saveCartMutation.mutate,
    isSavingCart: saveCartMutation.isPending,
    isAdding: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isRemoving: removeMutation.isPending,
    isClearing: clearMutation.isPending,
  };
}
