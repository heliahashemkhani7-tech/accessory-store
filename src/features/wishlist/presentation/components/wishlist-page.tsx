"use client";

import Image from "next/image";
import Link from "next/link";
import { resolveVariantPricing } from "@/shared/utils/variant-pricing";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  clearGuestWishlist,
  getGuestWishlist,
  removeGuestWishlistItem,
  subscribeToGuestCommerce,
  type GuestWishlistItem,
} from "@/shared/storage/guest-commerce-storage";

type WishlistApiItem = {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    images: {
      url: string;
      alt: string | null;
      isPrimary: boolean;
      sortOrder: number;
    }[];
    variants: {
      id: string;
      price: number;
      compareAtPrice: number | null;
      discountPrice: number | null;
      discountIsActive: boolean;
      discountStartsAt: string | null;
      discountEndsAt: string | null;
      availableQuantity: number;
      isAvailable: boolean;
    }[];
  };
};

type GuestProduct = {
  id: string;
  name: string;
  slug: string;
  images: {
    url: string;
    alt: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  priceRange: {
    min: number;
    max: number;
  };
  variants: {
    id: string;
    price: number;
    regularPrice: number;
    compareAtPrice: number | null;
    hasDiscount: boolean;
    availableQuantity: number;
    inStock: boolean;
  }[];
  inStock: boolean;
};

type WishlistCardItem = {
  itemId: string;
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  imageAlt: string;
  price: number | null;
  regularPrice: number | null;
  hasDiscount: boolean;
  compareAtPrice: number | null;
  inStock: boolean;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

const moneyFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${moneyFormatter.format(price)} تومان`;
}

async function readApiResponse<T>(response: Response): Promise<T> {
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "در دریافت اطلاعات با مشکل مواجه شد.");
  }

  return result.data;
}

function mapAccountItem(item: WishlistApiItem): WishlistCardItem {
  const product = item.product;
  const availableVariants = product.variants.filter(
    (variant) => variant.isAvailable,
  );
  const variants = availableVariants.length
    ? availableVariants
    : product.variants;

  const pricedVariants = variants.map((variant) =>
    resolveVariantPricing({
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      discountPrice: variant.discountPrice,
      discountIsActive: variant.discountIsActive,
      discountStartsAt: variant.discountStartsAt
        ? new Date(variant.discountStartsAt)
        : null,
      discountEndsAt: variant.discountEndsAt
        ? new Date(variant.discountEndsAt)
        : null,
    }),
  );

  const lowestPricedVariant = pricedVariants.length
    ? pricedVariants.reduce((lowest, current) =>
        current.price < lowest.price ? current : lowest,
      )
    : null;

  return {
    itemId: item.id,
    productId: product.id,
    name: product.name,
    slug: product.slug,
    image: product.images[0]?.url ?? null,
    imageAlt: product.images[0]?.alt || product.name,
    price: lowestPricedVariant?.price ?? null,
    regularPrice: lowestPricedVariant?.regularPrice ?? null,
    hasDiscount: lowestPricedVariant?.hasDiscount ?? false,
    compareAtPrice: lowestPricedVariant?.compareAtPrice ?? null,
    inStock: availableVariants.length > 0,
  };
}

async function fetchGuestProduct(
  item: GuestWishlistItem,
): Promise<WishlistCardItem | null> {
  const response = await fetch(
    `/api/storefront/products/${encodeURIComponent(item.productSlug)}`,
  );

  if (!response.ok) return null;

  const product = await readApiResponse<GuestProduct>(response);

  const availableVariants = product.variants.filter(
    (variant) => variant.inStock,
  );

  const variants = availableVariants.length
    ? availableVariants
    : product.variants;

  const lowestPricedVariant = variants.reduce<
    (typeof variants)[number] | null
  >(
    (lowest, current) =>
      !lowest || current.price < lowest.price ? current : lowest,
    null,
  );

  return {
    itemId: item.productId,
    productId: product.id,
    name: product.name,
    slug: product.slug,
    image: product.images[0]?.url ?? null,
    imageAlt: product.images[0]?.alt || product.name,
    price: lowestPricedVariant?.price ?? null,
    regularPrice: lowestPricedVariant?.regularPrice ?? null,
    hasDiscount: lowestPricedVariant?.hasDiscount ?? false,
    compareAtPrice: lowestPricedVariant?.compareAtPrice ?? null,
    inStock: availableVariants.length > 0,
  };
}

export function WishlistPage({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const [items, setItems] = useState<WishlistCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadWishlist = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isAuthenticated) {
        const response = await fetch("/api/wishlist", {
          cache: "no-store",
        });
        const data = await readApiResponse<{ items: WishlistApiItem[] }>(
          response,
        );

        setItems(data.items.map(mapAccountItem));
      } else {
        const guestItems = getGuestWishlist();
        const results = await Promise.allSettled(
          guestItems.map(fetchGuestProduct),
        );

        const products = results.flatMap((result) =>
          result.status === "fulfilled" && result.value
            ? [result.value]
            : [],
        );

        setItems(products);
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "دریافت علاقه‌مندی‌ها با مشکل مواجه شد.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadWishlist();

    if (isAuthenticated) return;

    return subscribeToGuestCommerce(() => {
      void loadWishlist();
    });
  }, [isAuthenticated, loadWishlist]);

  const handleRemove = async (item: WishlistCardItem) => {
    setRemovingId(item.itemId);
    setError(null);

    try {
      if (isAuthenticated) {
        const response = await fetch(
          `/api/wishlist/items/${encodeURIComponent(item.itemId)}`,
          { method: "DELETE" },
        );
        await readApiResponse(response);
      } else {
        removeGuestWishlistItem(item.productId);
      }

      setItems((current) =>
        current.filter((currentItem) => currentItem.productId !== item.productId),
      );
      toast.success("محصول از علاقه‌مندی‌ها حذف شد.");
    } catch (removeError) {
      const message =
        removeError instanceof Error
          ? removeError.message
          : "حذف محصول با مشکل مواجه شد.";

      setError(message);
      toast.error(message);
    } finally {
      setRemovingId(null);
    }
  };

  const handleClear = async () => {
    if (!items.length) return;

    setIsClearing(true);
    setError(null);

    try {
      if (isAuthenticated) {
        const response = await fetch("/api/wishlist", {
          method: "DELETE",
        });
        await readApiResponse(response);
      } else {
        clearGuestWishlist();
      }

      setItems([]);
      toast.success("همه علاقه‌مندی‌ها پاک شدند.");
    } catch (clearError) {
      const message =
        clearError instanceof Error
          ? clearError.message
          : "پاک‌کردن علاقه‌مندی‌ها با مشکل مواجه شد.";

      setError(message);
      toast.error(message);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <section
      dir="rtl"
      className="min-h-[65vh] bg-brand-cream px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-brand-line pb-6">
          <div>
            <p className="mb-2 text-xs tracking-[0.2em] text-brand-rose-gold">
              GEMMA · YOUR COLLECTION
            </p>
            <h1 className="text-2xl font-semibold text-brand-brown sm:text-3xl">
              علاقه‌مندی‌های من
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              محصولاتی که برای بعد نگه داشته‌اید.
              {!isLoading && ` ${moneyFormatter.format(items.length)} محصول`}
            </p>
          </div>

          {items.length > 0 && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              disabled={isClearing || Boolean(removingId)}
              className="rounded-full border border-brand-line px-5 py-2.5 text-sm text-brand-muted transition hover:border-brand-rose-gold hover:text-brand-brown disabled:opacity-50"
            >
              {isClearing ? "در حال پاک‌کردن..." : "پاک‌کردن همه"}
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadWishlist()}
              className="mt-2 font-medium underline"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-brand-ivory"
              >
                <div className="aspect-[4/5] bg-brand-muted-surface" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 rounded bg-brand-muted-surface" />
                  <div className="h-4 w-1/2 rounded bg-brand-muted-surface" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-brand-line bg-brand-ivory px-6 py-12 text-center">
            <span className="mb-5 text-5xl text-brand-rose-gold" aria-hidden="true">
              ♡
            </span>
            <h2 className="text-xl font-semibold text-brand-brown">
              هنوز محصولی ذخیره نکرده‌اید
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-7 text-brand-muted">
              محصولات مورد علاقه‌تان را با انتخاب قلب کنار آن‌ها اینجا نگه دارید.
            </p>
            <Link
              href="/products"
              className="mt-7 rounded-full bg-brand-olive px-7 py-3 text-sm text-brand-ivory transition hover:bg-brand-olive-hover"
            >
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {items.map((item) => (
              <article
                key={item.productId}
                className="group min-w-0 overflow-hidden rounded-2xl border border-brand-line bg-brand-ivory transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-brand-muted-surface">
                  <Link
                    href={`/products/${encodeURIComponent(item.slug)}`}
                    aria-label={`مشاهده ${item.name}`}
                    className="absolute inset-0"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-brand-muted">
                        تصویری موجود نیست
                      </div>
                    )}
                  </Link>

                  <button
                    type="button"
                    onClick={() => void handleRemove(item)}
                    disabled={removingId === item.itemId || isClearing}
                    aria-label={`حذف ${item.name} از علاقه‌مندی‌ها`}
                    className="absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-brand-ivory/95 text-lg text-brand-rose-gold shadow-sm transition hover:bg-white disabled:opacity-50"
                  >
                    {removingId === item.itemId ? "…" : "×"}
                  </button>

                  {!item.inStock && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-brand-brown/85 px-3 py-1 text-[11px] text-white">
                      ناموجود
                    </span>
                  )}
                </div>

                <div className="p-3 sm:p-4">
                  <Link
                    href={`/products/${encodeURIComponent(item.slug)}`}
                    className="line-clamp-2 min-h-11 text-sm font-medium leading-6 text-brand-brown transition hover:text-brand-olive"
                  >
                    {item.name}
                  </Link>

                  <div className="mt-3 min-h-12">
                    {item.price !== null ? (
                      item.hasDiscount ? (
                        <>
                          <p className="text-xs text-brand-muted line-through">
                            {formatPrice(item.regularPrice ?? item.price)}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-brand-olive">
                            {formatPrice(item.price)}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm font-semibold text-brand-olive">
                          {formatPrice(item.price)}
                        </p>
                      )
                    ) : (
                      <p className="text-xs text-brand-muted">
                        قیمت در صفحه محصول
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/products/${encodeURIComponent(item.slug)}`}
                    className="mt-3 flex w-full items-center justify-center rounded-full border border-brand-line px-3 py-2.5 text-xs text-brand-brown transition hover:border-brand-rose-gold hover:bg-brand-cream"
                  >
                    مشاهده محصول
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
