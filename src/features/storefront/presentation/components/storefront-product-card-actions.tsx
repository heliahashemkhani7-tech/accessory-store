"use client";

import { useEffect, useMemo, useState } from "react";
import { GitCompareArrows, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/features/cart/presentation/hooks/use-cart";
import {
  getGuestWishlist,
  subscribeToGuestCommerce,
  toggleGuestWishlistItem,
} from "@/shared/storage/guest-commerce-storage";
import type { StorefrontProduct } from "../hooks/use-storefront-products";
import { useProductComparison } from "../hooks/use-product-comparison";

type Props = {
  product: StorefrontProduct;
  isAuthenticated: boolean;
  userId?: string;
};

type WishlistResponse = {
  success: boolean;
  message?: string;
  data?: {
    items: {
      id: string;
      product: {
        id: string;
      };
    }[];
  };
};

export function StorefrontProductCardActions({
  product,
  isAuthenticated,
  userId,
}: Props) {
  const {
    cartQuery,
    addItem,
    updateItem,
    removeItem,
    isAdding,
    isUpdating,
    isRemoving,
  } = useCart(isAuthenticated, userId);

  const [selectedValues, setSelectedValues] = useState<
    Record<string, string>
  >({});
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((variant) => variant.availableQuantity > 0)?.id ??
      product.variants[0]?.id ??
      "",
  );

  const comparison = useProductComparison();
  const isCompared = comparison.items.some((item) => item.id === product.id);

  const [isFavorite, setIsFavorite] = useState(false);
  const [wishlistItemId, setWishlistItemId] = useState<string | null>(null);
  const [isWishlistLoading, setIsWishlistLoading] = useState(isAuthenticated);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  const selectedVariant = useMemo(() => {
    if (product.attributes.length === 0) {
      return (
        product.variants.find(
          (variant) => variant.id === selectedVariantId,
        ) ?? null
      );
    }

    if (
      Object.keys(selectedValues).length !== product.attributes.length
    ) {
      return null;
    }

    return (
      product.variants.find((variant) =>
        product.attributes.every((attribute) =>
          variant.attributeValueIds.some(
            (item) =>
              item.attributeId === attribute.id &&
              item.valueId === selectedValues[attribute.id],
          ),
        ),
      ) ?? null
    );
  }, [
    product.attributes,
    product.variants,
    selectedValues,
    selectedVariantId,
  ]);

  const cartItem = selectedVariant
    ? cartQuery.data?.items.find(
        (item) => item.variantId === selectedVariant.id,
      )
    : undefined;

  const displayedPrice = selectedVariant?.price ?? product.price;
  const displayedCompareAtPrice =
    selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const hasDiscount = selectedVariant
    ? selectedVariant.hasDiscount
    : product.hasDiscount;

  const priceFormatter = useMemo(
    () => new Intl.NumberFormat("fa-IR"),
    [],
  );

  useEffect(() => {
    if (!isAuthenticated) {
      const syncWishlist = () => {
        const item = getGuestWishlist().find(
          (entry) => entry.productId === product.id,
        );
        setIsFavorite(Boolean(item));
        setWishlistItemId(null);
      };

      syncWishlist();
      setIsWishlistLoading(false);

      return subscribeToGuestCommerce(syncWishlist);
    }

    let cancelled = false;

    async function loadWishlist() {
      try {
        const response = await fetch("/api/wishlist");
        const result = (await response.json()) as WishlistResponse;

        if (!response.ok || !result.success) {
          throw new Error(result.message || "دریافت علاقه‌مندی‌ها انجام نشد.");
        }

        const item = result.data?.items.find(
          (entry) => entry.product.id === product.id,
        );

        if (!cancelled) {
          setWishlistItemId(item?.id ?? null);
          setIsFavorite(Boolean(item));
        }
      } catch {
        if (!cancelled) {
          setIsFavorite(false);
          setWishlistItemId(null);
        }
      } finally {
        if (!cancelled) {
          setIsWishlistLoading(false);
        }
      }
    }

    setIsWishlistLoading(true);
    void loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, product.id]);

  function isAttributeValueAvailable(
    attributeId: string,
    valueId: string,
  ) {
    return product.variants.some(
      (variant) =>
        variant.availableQuantity > 0 &&
        variant.attributeValueIds.some(
          (item) =>
            item.attributeId === attributeId && item.valueId === valueId,
        ),
    );
  }

  function selectAttributeValue(attributeId: string, valueId: string) {
    setSelectedValues((current) => ({
      ...current,
      [attributeId]: valueId,
    }));
  }

  async function toggleWishlist() {
    if (isWishlistLoading || isTogglingWishlist) return;

    setIsTogglingWishlist(true);

    try {
      if (!isAuthenticated) {
        const result = toggleGuestWishlistItem({
          productId: product.id,
          productSlug: product.slug,
        });

        setIsFavorite(result.isFavorite);
        toast.success(
          result.isFavorite
            ? "محصول به علاقه‌مندی‌ها اضافه شد."
            : "محصول از علاقه‌مندی‌ها حذف شد.",
        );
        return;
      }

      const response = wishlistItemId
        ? await fetch(
            `/api/wishlist/items/${encodeURIComponent(wishlistItemId)}`,
            { method: "DELETE" },
          )
        : await fetch("/api/wishlist/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: product.id }),
          });

      const result = (await response.json()) as WishlistResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "تغییر علاقه‌مندی انجام نشد.",
        );
      }

      const item = result.data?.items.find(
        (entry) => entry.product.id === product.id,
      );

      setWishlistItemId(item?.id ?? null);
      setIsFavorite(Boolean(item));

      toast.success(
        item
          ? "محصول به علاقه‌مندی‌ها اضافه شد."
          : "محصول از علاقه‌مندی‌ها حذف شد.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "تغییر علاقه‌مندی انجام نشد.",
      );
    } finally {
      setIsTogglingWishlist(false);
    }
  }

  function increaseQuantity() {
    if (!cartItem || !selectedVariant) return;

    const nextQuantity = cartItem.quantity + 1;
    const maximum = Math.min(100, selectedVariant.availableQuantity);

    if (nextQuantity > maximum) {
      toast.error("موجودی بیشتری از این تنوع در دسترس نیست.");
      return;
    }

    updateItem({
      itemId: cartItem.id,
      quantity: nextQuantity,
    });
  }

  function decreaseQuantity() {
    if (!cartItem) return;

    if (cartItem.quantity <= 1) {
      removeItem(cartItem.id);
      return;
    }

    updateItem({
      itemId: cartItem.id,
      quantity: cartItem.quantity - 1,
    });
  }

  const canAddToCart =
    Boolean(selectedVariant) &&
    selectedVariant!.availableQuantity > 0 &&
    !cartQuery.isLoading &&
    !isAdding &&
    !isUpdating &&
    !isRemoving;

  return (
    <div className="mt-1.5 flex w-full min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-xs font-semibold text-foreground">
          {priceFormatter.format(displayedPrice)} تومان
        </span>

        {hasDiscount &&
        displayedCompareAtPrice !== null &&
        displayedCompareAtPrice > displayedPrice ? (
          <span className="text-[10px] text-brand-muted line-through">
            {priceFormatter.format(displayedCompareAtPrice)} تومان
          </span>
        ) : null}
      </div>

      {product.attributes.length > 0 ? (
        <div className="space-y-1">
          {product.attributes.map((attribute) => (
            <div key={attribute.id} className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5">
              <span className="text-[10px] text-brand-muted">
                {attribute.name}:
              </span>

              {attribute.values.map((value) => {
                const selected =
                  selectedValues[attribute.id] === value.id;
                const available = isAttributeValueAvailable(
                  attribute.id,
                  value.id,
                );

                return (
                  <button
                    key={value.id}
                    type="button"
                    disabled={!available}
                    onClick={() =>
                      selectAttributeValue(attribute.id, value.id)
                    }
                    className={`rounded-full border max-w-full break-words px-2 py-0.5 text-[10px] leading-4 transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                      selected
                        ? "border-brand-olive bg-brand-olive text-brand-ivory"
                        : "border-brand-line text-foreground hover:border-brand-olive"
                    }`}
                  >
                    {value.value}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : product.variants.length > 1 ? (
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          <span className="w-full text-[10px] text-brand-muted">
            انتخاب تنوع:
          </span>

          {product.variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              disabled={variant.availableQuantity <= 0}
              onClick={() => setSelectedVariantId(variant.id)}
              className={`rounded-full border max-w-full break-words px-2 py-0.5 text-[10px] leading-4 transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                selectedVariantId === variant.id
                  ? "border-brand-olive bg-brand-olive text-brand-ivory"
                  : "border-brand-line text-foreground hover:border-brand-olive"
              }`}
            >
              {variant.name || variant.sku}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-auto grid w-full min-w-0 grid-cols-[minmax(0,1fr)_2.25rem_2.25rem] items-center gap-1 pt-2">
        {cartItem ? (
          <div className="flex min-h-9 min-w-0 items-center justify-between rounded-full border border-brand-olive px-1.5">
            <button
              type="button"
              onClick={increaseQuantity}
              disabled={
                isUpdating ||
                isRemoving ||
                !selectedVariant ||
                cartItem.quantity >=
                  Math.min(100, selectedVariant.availableQuantity)
              }
              aria-label="افزایش تعداد"
              className="p-1 text-brand-olive disabled:opacity-40"
            >
              <Plus size={16} />
            </button>

            <span className="text-sm font-semibold tabular-nums">
              {priceFormatter.format(cartItem.quantity)}
            </span>

            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={isUpdating || isRemoving}
              aria-label="کاهش تعداد"
              className="p-1 text-brand-olive disabled:opacity-40"
            >
              <Minus size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!canAddToCart}
            onClick={() => {
              if (!selectedVariant) return;

              addItem({
                variantId: selectedVariant.id,
                productSlug: product.slug,
                quantity: 1,
              });
            }}
            className="flex min-h-9 w-full min-w-0 items-center justify-center gap-1 overflow-hidden rounded-full bg-brand-olive px-1.5 text-[10px] font-medium leading-4 text-brand-ivory transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag size={13} className="shrink-0" />
            <span className="min-w-0 truncate">
              {isAdding
                ? "در حال افزودن..."
                : !selectedVariant
                  ? "تنوع را انتخاب کنید"
                  : selectedVariant.availableQuantity <= 0
                    ? "ناموجود"
                    : "افزودن به سبد"}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const result = comparison.toggle({
              id: product.id,
              slug: product.slug,
            });
            if (result === "limit") {
              toast.error("حداکثر ۴ محصول را می‌توانید مقایسه کنید.");
            } else {
              toast.success(
                result === "added"
                  ? "محصول به فهرست مقایسه اضافه شد."
                  : "محصول از فهرست مقایسه حذف شد.",
              );
            }
          }}
          aria-label={isCompared ? "حذف از مقایسه" : "افزودن به مقایسه"}
          aria-pressed={isCompared}
          title={isCompared ? "حذف از مقایسه" : "مقایسه محصول"}
          className={`flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
            isCompared
              ? "border-brand-olive bg-brand-olive text-brand-ivory"
              : "border-brand-line text-brand-olive hover:bg-brand-rose-gold-soft"
          }`}
        >
          <GitCompareArrows size={16} />
        </button>
        <button
          type="button"
          onClick={() => void toggleWishlist()}
          disabled={isWishlistLoading || isTogglingWishlist}
          aria-label={
            isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
          }
          aria-pressed={isFavorite}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-line text-brand-rose-gold transition-colors hover:bg-brand-rose-gold-soft disabled:opacity-40"
        >
          <Heart
            size={17}
            fill={isFavorite ? "currentColor" : "none"}
          />
        </button>
      </div>
    </div>
  );
}
