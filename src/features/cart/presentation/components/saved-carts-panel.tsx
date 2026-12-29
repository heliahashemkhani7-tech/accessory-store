"use client";

import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteGuestSavedCart,
  getGuestSavedCarts,
  addGuestCartItem,
} from "@/shared/storage/guest-commerce-storage";

type SavedCartItem = {
  variantId: string;
  quantity: number;
  productSlug?: string;
};

type SavedCart = {
  id: string;
  items: SavedCartItem[];
  createdAt?: string;
  savedAt?: string;
};

type PreviewItem = {
  variantId: string;
  quantity: number;
  productName: string;
  productSlug: string | null;
  productImage: {
    url: string;
    thumbnailUrl: string | null;
    alt: string;
  } | null;
  variantName: string | null;
  sku: string | null;
  price: number | null;
  compareAtPrice: number | null;
  subtotal: number | null;
  availableQuantity: number;
  isAvailable: boolean;
  unavailableReason: string | null;
};

type Props = {
  isAuthenticated: boolean;
};

function formatPrice(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function formatDate(value?: string) {
  if (!value) return "تاریخ نامشخص";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "تاریخ نامشخص";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
  }).format(date);
}

export function SavedCartsPanel({ isAuthenticated }: Props) {
  const queryClient = useQueryClient();

  const savedQuery = useQuery({
    queryKey: ["saved-carts", isAuthenticated],
    queryFn: async (): Promise<SavedCart[]> => {
      if (!isAuthenticated) return getGuestSavedCarts();

      const response = await fetch("/api/cart/saved");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "دریافت سبدهای ذخیره‌شده ناموفق بود.");
      }

      return result.data;
    },
  });

  const savedCarts = savedQuery.data ?? [];

  const previewQuery = useQuery({
    queryKey: [
      "saved-carts-preview",
      savedCarts.map((cart) => ({
        id: cart.id,
        items: cart.items,
      })),
    ],
    enabled: savedCarts.length > 0,
    queryFn: async (): Promise<PreviewItem[]> => {
      const items = savedCarts.flatMap((cart) =>
        cart.items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      );

      const response = await fetch("/api/cart/saved/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "دریافت جزئیات محصولات ناموفق بود.");
      }

      return result.data;
    },
  });

  const previewMap = new Map(
    (previewQuery.data ?? []).map((item) => [item.variantId, item]),
  );

  const restoreMutation = useMutation({
    mutationFn: async (savedCart: SavedCart) => {
      if (isAuthenticated) {
        const response = await fetch("/api/cart/saved/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ savedCartId: savedCart.id }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "بازیابی سبد ناموفق بود.");
        }

        return;
      }

      for (const item of savedCart.items) {
        if (!item.productSlug) {
          throw new Error("اطلاعات یکی از محصولات ذخیره‌شده ناقص است.");
        }

        addGuestCartItem({
          variantId: item.variantId,
          productSlug: item.productSlug,
          quantity: item.quantity,
        });
      }

      deleteGuestSavedCart(savedCart.id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      await queryClient.invalidateQueries({ queryKey: ["saved-carts"] });
      await queryClient.invalidateQueries({ queryKey: ["saved-carts-preview"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (savedCartId: string) => {
      if (!isAuthenticated) {
        deleteGuestSavedCart(savedCartId);
        return;
      }

      const response = await fetch("/api/cart/saved", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ savedCartId }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "حذف سبد ناموفق بود.");
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["saved-carts"] });
      await queryClient.invalidateQueries({ queryKey: ["saved-carts-preview"] });
    },
  });

  if (savedQuery.isPending) {
    return (
      <p className="py-12 text-center text-sm text-brand-muted">
        در حال دریافت سبدهای ذخیره‌شده...
      </p>
    );
  }

  if (savedQuery.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-brand-line bg-brand-ivory p-6 text-center"
      >
        <p className="text-sm text-brand-danger">{savedQuery.error.message}</p>
        <button
          type="button"
          onClick={() => savedQuery.refetch()}
          className="mt-4 text-sm text-brand-olive"
        >
          تلاش دوباره
        </button>
      </div>
    );
  }

  if (savedCarts.length === 0) {
    return (
      <section className="rounded-2xl border border-brand-line bg-brand-ivory px-6 py-16 text-center">
        <p className="text-base font-semibold text-brand-brown">
          هنوز سبدی ذخیره نکرده‌اید.
        </p>
        <p className="mt-2 text-sm text-brand-muted">
          سبد خرید فعلی را ذخیره کنید تا بعداً بتوانید آن را بازیابی کنید.
        </p>
      </section>
    );
  }

  if (previewQuery.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-brand-line bg-brand-ivory p-6 text-center"
      >
        <p className="text-sm text-brand-danger">
          {previewQuery.error.message}
        </p>
        <button
          type="button"
          onClick={() => previewQuery.refetch()}
          className="mt-4 text-sm text-brand-olive"
        >
          تلاش دوباره
        </button>
      </div>
    );
  }

  if (previewQuery.isPending) {
    return (
      <p className="py-12 text-center text-sm text-brand-muted">
        در حال دریافت جزئیات محصولات...
      </p>
    );
  }

  return (
    <section className="space-y-5">
      {(restoreMutation.isError || deleteMutation.isError) && (
        <p
          role="alert"
          className="rounded-xl bg-brand-danger/10 p-3 text-sm text-brand-danger"
        >
          {restoreMutation.error?.message || deleteMutation.error?.message}
        </p>
      )}

      {savedCarts.map((savedCart) => {
        const items = savedCart.items.map((item) => ({
          ...item,
          preview: previewMap.get(item.variantId),
        }));

        const totalPrice = items.reduce(
          (total, item) =>
            total + (item.preview?.subtotal ?? 0),
          0,
        );

        const unavailableCount = items.filter(
          (item) => !item.preview?.isAvailable,
        ).length;

        const isBusy =
          restoreMutation.isPending || deleteMutation.isPending;

        return (
          <article
            key={savedCart.id}
            className="overflow-hidden rounded-2xl border border-brand-line bg-brand-ivory"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h2 className="font-semibold text-brand-brown">
                  سبد خرید ذخیره‌شده
                </h2>
                <p className="mt-1 text-xs text-brand-muted">
                  {items.length} تنوع محصول
                  {" · "}
                  {formatDate(savedCart.savedAt || savedCart.createdAt)}
                </p>
              </div>

              <span className="text-xs text-brand-rose-gold">
                ذخیره‌شده
              </span>
            </div>

            <div className="space-y-4 border-t border-brand-line px-5 py-4">
              {items.map((item, index) => {
                const product = item.preview;

                return (
                  <div
                    key={`${item.variantId}-${index}`}
                    className="flex gap-4"
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-brand-muted-surface">
                      {product?.productImage?.url ? (
                        <Image
                          src={
                            product.productImage.thumbnailUrl ||
                            product.productImage.url
                          }
                          alt={product.productImage.alt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-xs text-brand-muted">
                          GEMMA
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-brand-brown">
                        {product?.productName || "محصول نامشخص"}
                      </p>

                      {product?.variantName && (
                        <p className="mt-1 text-xs text-brand-muted">
                          تنوع: {product.variantName}
                        </p>
                      )}

                      {product?.sku && (
                        <p className="mt-1 text-xs text-brand-muted">
                          کد محصول: {product.sku}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-muted">
                        <span>تعداد: {item.quantity}</span>
                        {product && (
                          <span>
                            موجودی: {product.availableQuantity}
                          </span>
                        )}
                      </div>

                      {product?.price !== null &&
                      product?.price !== undefined ? (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold text-brand-olive">
                            {formatPrice(product.price)}
                          </span>
                          {product.compareAtPrice !== null &&
                            product.compareAtPrice > product.price && (
                              <span className="text-xs text-brand-muted line-through">
                                {formatPrice(product.compareAtPrice)}
                              </span>
                            )}
                        </div>
                      ) : null}

                      {product && !product.isAvailable && (
                        <p className="mt-2 text-xs text-brand-danger">
                          {product.unavailableReason ||
                            "این محصول فعلاً قابل خرید نیست."}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-brand-line bg-brand-muted-surface/40 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-brand-muted">
                  جمع قیمت فعلی
                </span>
                <span className="text-base font-bold text-brand-olive">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              {unavailableCount > 0 && (
                <p className="mt-3 text-xs leading-6 text-brand-danger">
                  {unavailableCount} تنوع از این سبد در حال حاضر موجود یا قابل
                  خرید نیست. هنگام بازیابی، موجودی و وضعیت محصولات دوباره
                  بررسی می‌شود.
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => restoreMutation.mutate(savedCart)}
                  className="rounded-full bg-brand-olive px-5 py-2.5 text-xs text-brand-ivory transition-colors hover:bg-brand-olive-hover disabled:opacity-50"
                >
                  {restoreMutation.isPending
                    ? "در حال بازیابی..."
                    : "بازیابی سبد"}
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => deleteMutation.mutate(savedCart.id)}
                  className="rounded-full border border-brand-danger px-5 py-2.5 text-xs text-brand-danger disabled:opacity-50"
                >
                  حذف سبد
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}