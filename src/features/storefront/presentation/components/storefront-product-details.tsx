"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { StorefrontProductDetails } from "../hooks/use-storefront-product-details";
import {
  addGuestCartItem,
  getGuestWishlist,
  subscribeToGuestCommerce,
  toggleGuestWishlistItem,
} from "@/shared/storage/guest-commerce-storage";

type StorefrontProductDetailsProps = {
  product: StorefrontProductDetails;
  isAuthenticated: boolean;
};

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${tomanFormatter.format(price)} ØªÙˆÙ…Ø§Ù†`;
}

export function StorefrontProductDetails({
  product,
  isAuthenticated,
}: StorefrontProductDetailsProps) {
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(
    {},
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [wishlistItemId, setWishlistItemId] = useState<string | null>(null);
  const [isWishlistLoading, setIsWishlistLoading] = useState(isAuthenticated);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      const syncWishlist = () => {
        setIsFavorite(
          getGuestWishlist().some((item) => item.productId === product.id),
        );
      };

      syncWishlist();
      setIsWishlistLoading(false);
      return subscribeToGuestCommerce(syncWishlist);
    }

    let cancelled = false;

    async function loadWishlist() {
      try {
        const response = await fetch("/api/wishlist");
        const result = (await response.json()) as {
          success: boolean;
          data?: {
            items: { id: string; product: { id: string } }[];
          };
        };

        if (!response.ok || !result.success || !result.data) return;

        const item = result.data.items.find(
          (entry) => entry.product.id === product.id,
        );

        if (!cancelled) {
          setWishlistItemId(item?.id ?? null);
          setIsFavorite(Boolean(item));
        }
      } catch {
        // ÙˆØ¶Ø¹ÛŒØª Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒ Ø¯Ø± Ù…Ø±Ø§Ø¬Ø¹Ù‡ Ø¨Ø¹Ø¯ÛŒ Ø¯ÙˆØ¨Ø§Ø±Ù‡ Ø¯Ø±ÛŒØ§ÙØª Ù…ÛŒâ€ŒØ´ÙˆØ¯.
      } finally {
        if (!cancelled) setIsWishlistLoading(false);
      }
    }

    void loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, product.id]);

  const selectedVariant = useMemo(() => {
    const selectedEntries = Object.entries(selectedValues);

    if (selectedEntries.length === 0) {
      return (
        product.variants.find((variant) => variant.inStock) ??
        product.variants[0] ??
        null
      );
    }

    return (
      product.variants.find((variant) =>
        selectedEntries.every(([attributeId, valueId]) =>
          variant.attributes.some(
            (attribute) =>
              attribute.attributeId === attributeId &&
              attribute.valueId === valueId,
          ),
        ),
      ) ?? null
    );
  }, [product.variants, selectedValues]);

  const hasSelectedVariantDiscount = Boolean(
    selectedVariant?.hasDiscount &&
    selectedVariant.regularPrice > selectedVariant.price,
  );

  const images = product.images;
  const selectedImage = images[selectedImageIndex] ?? images[0] ?? null;
  const maxQuantity = selectedVariant
    ? Math.min(100, selectedVariant.availableQuantity)
    : 0;

  function selectAttributeValue(attributeId: string, valueId: string) {
    setSelectedValues((current) => ({
      ...current,
      [attributeId]: valueId,
    }));
    setQuantity(1);
  }

  function isAttributeValueAvailable(
    attributeId: string,
    valueId: string,
  ) {
    const otherSelections = Object.entries(selectedValues).filter(
      ([selectedAttributeId]) => selectedAttributeId !== attributeId,
    );

    return product.variants.some(
      (variant) =>
        variant.inStock &&
        variant.attributes.some(
          (attribute) =>
            attribute.attributeId === attributeId &&
            attribute.valueId === valueId,
        ) &&
        otherSelections.every(([otherAttributeId, otherValueId]) =>
          variant.attributes.some(
            (attribute) =>
              attribute.attributeId === otherAttributeId &&
              attribute.valueId === otherValueId,
          ),
        ),
    );
  }

  async function addToCart() {
    if (!selectedVariant || !selectedVariant.inStock) {
      toast.error("Ù„Ø·ÙØ§Ù‹ ÛŒÚ© ØªÙ†ÙˆØ¹ Ù…ÙˆØ¬ÙˆØ¯ Ø§Ø² Ù…Ø­ØµÙˆÙ„ Ø±Ø§ Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯.");
      return;
    }

    if (quantity < 1 || quantity > selectedVariant.availableQuantity) {
      toast.error("ØªØ¹Ø¯Ø§Ø¯ Ø§Ù†ØªØ®Ø§Ø¨â€ŒØ´Ø¯Ù‡ Ø¨ÛŒØ´ØªØ± Ø§Ø² Ù…ÙˆØ¬ÙˆØ¯ÛŒ Ù…Ø­ØµÙˆÙ„ Ø§Ø³Øª.");
      return;
    }

    if (!isAuthenticated) {
      try {
        addGuestCartItem({
          variantId: selectedVariant.id,
          productSlug: product.slug,
          quantity,
        });
        toast.success("Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø³Ø¨Ø¯ Ø®Ø±ÛŒØ¯ Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯.");
      } catch {
        toast.error("Ø§ÙØ²ÙˆØ¯Ù† Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø³Ø¨Ø¯ Ø®Ø±ÛŒØ¯ Ø¨Ø§ Ù…Ø´Ú©Ù„ Ù…ÙˆØ§Ø¬Ù‡ Ø´Ø¯.");
      }
      return;
    }

    setIsAdding(true);

    try {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          variantId: selectedVariant.id,
          quantity,
        }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Ø§ÙØ²ÙˆØ¯Ù† Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø³Ø¨Ø¯ Ø®Ø±ÛŒØ¯ Ø¨Ø§ Ù…Ø´Ú©Ù„ Ù…ÙˆØ§Ø¬Ù‡ Ø´Ø¯.",
        );
      }

      toast.success(result.message || "Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø³Ø¨Ø¯ Ø®Ø±ÛŒØ¯ Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Ù…Ø´Ú©Ù„ÛŒ Ø¯Ø± Ø§ÙØ²ÙˆØ¯Ù† Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø³Ø¨Ø¯ Ø®Ø±ÛŒØ¯ Ù¾ÛŒØ´ Ø¢Ù…Ø¯.",
      );
    } finally {
      setIsAdding(false);
    }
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
            ? "Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§ Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯."
            : "Ù…Ø­ØµÙˆÙ„ Ø§Ø² Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§ Ø­Ø°Ù Ø´Ø¯.",
        );
        return;
      }

      const response = await fetch(
        wishlistItemId
          ? `/api/wishlist/items/${encodeURIComponent(wishlistItemId)}`
          : "/api/wishlist/items",
        {
          method: wishlistItemId ? "DELETE" : "POST",
          ...(wishlistItemId
            ? {}
            : {
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId: product.id }),
              }),
        },
      );

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: {
          items: { id: string; product: { id: string } }[];
        };
      };

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ ÙÙ‡Ø±Ø³Øª Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§ Ø¨Ø§ Ù…Ø´Ú©Ù„ Ù…ÙˆØ§Ø¬Ù‡ Ø´Ø¯.");
      }

      const item = result.data.items.find(
        (entry) => entry.product.id === product.id,
      );

      setWishlistItemId(item?.id ?? null);
      setIsFavorite(Boolean(item));
      toast.success(
        item
          ? "Ù…Ø­ØµÙˆÙ„ Ø¨Ù‡ Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§ Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯."
          : "Ù…Ø­ØµÙˆÙ„ Ø§Ø² Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§ Ø­Ø°Ù Ø´Ø¯.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ ÙÙ‡Ø±Ø³Øª Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§ Ø¨Ø§ Ù…Ø´Ú©Ù„ Ù…ÙˆØ§Ø¬Ù‡ Ø´Ø¯.",
      );
    } finally {
      setIsTogglingWishlist(false);
    }
  }
  return (
    <div className="min-h-screen bg-brand-cream px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <nav
          aria-label="Ù…Ø³ÛŒØ± ØµÙØ­Ù‡"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-brand-muted"
        >
          <Link href="/" className="transition-colors hover:text-brand-rose-gold">
            Ø®Ø§Ù†Ù‡
          </Link>
          <ChevronLeft size={14} />
          <Link
            href="/products"
            className="transition-colors hover:text-brand-rose-gold"
          >
            Ù…Ø­ØµÙˆÙ„Ø§Øª
          </Link>
          <ChevronLeft size={14} />
          <Link
            href={`/products?category=${encodeURIComponent(product.category.slug)}`}
            className="transition-colors hover:text-brand-rose-gold"
          >
            {product.category.name}
          </Link>
          <ChevronLeft size={14} />
          <span className="text-brand-brown">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          <section aria-label="ØªØµØ§ÙˆÛŒØ± Ù…Ø­ØµÙˆÙ„" className="min-w-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-brand-line bg-brand-ivory shadow-sm">
              {selectedImage ? (
                <Image
                  src={selectedImage.url}
                  alt={selectedImage.alt}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-brand-muted">
                  ØªØµÙˆÛŒØ± Ù…Ø­ØµÙˆÙ„ Ù…ÙˆØ¬ÙˆØ¯ Ù†ÛŒØ³Øª
                </div>
              )}

              {hasSelectedVariantDiscount ? (
                <span className="absolute right-4 top-4 rounded-full bg-brand-rose-gold-soft px-4 py-2 text-xs font-medium text-brand-rose-gold">
                  Ø¯Ø§Ø±Ø§ÛŒ ØªØ®ÙÛŒÙ
                </span>
              ) : null}
            </div>

            {images.length > 1 ? (
              <div className="mt-4 grid grid-cols-5 gap-2.5 sm:grid-cols-6">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    aria-label={`Ù†Ù…Ø§ÛŒØ´ ØªØµÙˆÛŒØ± ${index + 1}`}
                    aria-pressed={selectedImageIndex === index}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-brand-ivory transition-colors ${
                      selectedImageIndex === index
                        ? "border-brand-rose-gold"
                        : "border-brand-line hover:border-brand-olive"
                    }`}
                  >
                    <Image
                      src={image.thumbnailUrl || image.url}
                      alt={image.alt}
                      fill
                      unoptimized
                      sizes="100px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <section className="min-w-0 rounded-3xl border border-brand-line bg-white/70 p-5 shadow-sm sm:p-7 lg:p-8">
            <div className="border-b border-brand-line/70 pb-6">
              <p className="mb-3 text-[11px] font-semibold tracking-[0.22em] text-brand-rose-gold">
                GEMMA COLLECTION
              </p>

              {product.brand ? (
                <Link
                  href={`/products?brandId=${encodeURIComponent(product.brand.id)}`}
                  className="mb-3 inline-flex items-center gap-2 text-sm text-brand-rose-gold transition-colors hover:text-brand-brown"
                >
                  {product.brand.logo ? (
                    <Image
                      src={product.brand.logo}
                      alt=""
                      width={32}
                      height={32}
                      unoptimized
                      className="size-8 rounded-full border border-brand-line bg-white object-contain"
                    />
                  ) : null}
                  <span>{product.brand.name}</span>
                </Link>
              ) : null}

              <h1 className="text-2xl font-bold leading-relaxed text-brand-brown sm:text-3xl">
                {product.name}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-brand-rose-gold-soft/40 px-4 py-4">
                {selectedVariant ? (
                  <>
                    <span className="text-xl font-semibold text-brand-brown">
                      {formatPrice(selectedVariant.price)}
                    </span>

                    {selectedVariant.hasDiscount &&
                    selectedVariant.regularPrice > selectedVariant.price ? (
                      <span className="text-sm text-brand-muted line-through">
                        {formatPrice(selectedVariant.regularPrice)}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-sm text-brand-danger">
                    Ø§ÛŒÙ† ØªØ±Ú©ÛŒØ¨ Ø§Ø² ÙˆÛŒÚ˜Ú¯ÛŒâ€ŒÙ‡Ø§ÛŒ Ù…Ø­ØµÙˆÙ„ Ù…ÙˆØ¬ÙˆØ¯ Ù†ÛŒØ³Øª.
                  </span>
                )}
              </div>
            </div>

            {product.description ? (
              <div className="mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-5">
                <h2 className="mb-3 text-sm font-bold text-brand-brown">
                  Ø¯Ø±Ø¨Ø§Ø±Ù‡ Ù…Ø­ØµÙˆÙ„
                </h2>
                <p className="whitespace-pre-line text-sm leading-8 text-brand-muted">
                  {product.description}
                </p>
              </div>
            ) : null}

            {product.attributes.length > 0 ? (
              <div className="space-y-6 mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-5">
                {product.attributes.map((attribute) => (
                  <section key={attribute.id}>
                    <h2 className="mb-3 text-sm font-bold text-brand-brown">
                      {attribute.name}
                      <span className="mr-2 font-normal text-brand-muted">
                        {attribute.values.find(
                          (value) =>
                            selectedValues[attribute.id] === value.id,
                        )?.value ?? "Ø±Ø§ Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯"}
                      </span>
                    </h2>

                    <div className="flex flex-wrap gap-2">
                      {attribute.values.map((value) => {
                        const isSelected =
                          selectedValues[attribute.id] === value.id;
                        const isAvailable = isAttributeValueAvailable(
                          attribute.id,
                          value.id,
                        );

                        return (
                          <button
                            key={value.id}
                            type="button"
                            disabled={!isAvailable}
                            onClick={() =>
                              selectAttributeValue(attribute.id, value.id)
                            }
                            aria-pressed={isSelected}
                            className={`min-h-10 rounded-xl border px-4 text-sm transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-35 ${
                              isSelected
                                ? "border-brand-olive bg-brand-olive text-brand-ivory"
                                : "border-brand-line bg-brand-ivory text-brand-brown hover:border-brand-rose-gold"
                            }`}
                          >
                            {value.value}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            ) : null}

            <div className="mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium text-brand-brown">
                  ÙˆØ¶Ø¹ÛŒØª Ù…ÙˆØ¬ÙˆØ¯ÛŒ
                </span>

                {selectedVariant?.inStock ? (
                  <span className="text-sm text-brand-olive">
                    Ù…ÙˆØ¬ÙˆØ¯ Â· {tomanFormatter.format(selectedVariant.availableQuantity)} Ø¹Ø¯Ø¯
                  </span>
                ) : (
                  <span className="text-sm text-brand-danger">
                    Ù†Ø§Ù…ÙˆØ¬ÙˆØ¯
                  </span>
                )}
              </div>

              {selectedVariant?.inStock ? (
                <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-white/80 px-3 py-3">
                  <span className="text-sm text-brand-muted">ØªØ¹Ø¯Ø§Ø¯</span>

                  <div className="flex h-11 items-center rounded-xl border border-brand-line bg-white">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                      aria-label="Ú©Ø§Ù‡Ø´ ØªØ¹Ø¯Ø§Ø¯"
                      className="flex size-10 items-center justify-center text-brand-brown disabled:opacity-35"
                    >
                      <Minus size={15} />
                    </button>

                    <span
                      aria-live="polite"
                      className="min-w-8 text-center text-sm font-medium tabular-nums"
                    >
                      {tomanFormatter.format(quantity)}
                    </span>

                    <button
                      type="button"
                      disabled={quantity >= maxQuantity}
                      onClick={() =>
                        setQuantity((current) =>
                          Math.min(maxQuantity, current + 1),
                        )
                      }
                      aria-label="Ø§ÙØ²Ø§ÛŒØ´ ØªØ¹Ø¯Ø§Ø¯"
                      className="flex size-10 items-center justify-center text-brand-brown disabled:opacity-35"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-4 sm:p-5">
              <div className="flex gap-3">
                <Button
                  type="button"
                  disabled={
                    isAdding ||
                    !selectedVariant?.inStock ||
                    !selectedVariant
                  }
                  onClick={addToCart}
                  className="h-12 flex-1 rounded-xl bg-brand-olive text-brand-ivory shadow-sm transition-all hover:bg-brand-olive-hover"
                >
                  <ShoppingBag size={18} />
                  {isAdding ? "Ø¯Ø± Ø­Ø§Ù„ Ø§ÙØ²ÙˆØ¯Ù†..." : "Ø§ÙØ²ÙˆØ¯Ù† Ø¨Ù‡ Ø³Ø¨Ø¯ Ø®Ø±ÛŒØ¯"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  aria-label={
                    isFavorite
                      ? "Ø­Ø°Ù Ø§Ø² Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§"
                      : "Ø§ÙØ²ÙˆØ¯Ù† Ø¨Ù‡ Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§"
                  }
                  title={
                    isFavorite
                      ? "Ø­Ø°Ù Ø§Ø² Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§"
                      : "Ø§ÙØ²ÙˆØ¯Ù† Ø¨Ù‡ Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ÛŒâ€ŒÙ‡Ø§"
                  }
                  disabled={isWishlistLoading || isTogglingWishlist}
                  onClick={toggleWishlist}
                  className="h-12 w-12 shrink-0 rounded-xl border-brand-rose-gold text-brand-rose-gold hover:bg-brand-rose-gold/10"
                >
                  <Heart
                    size={19}
                    fill={isFavorite ? "currentColor" : "none"}
                  />
                </Button>
              </div>
<Link
                href="/products"
                className="mt-4 flex items-center justify-center gap-2 text-sm text-brand-muted transition-colors hover:text-brand-rose-gold"
              >
                <ChevronRight size={16} />
                Ø¨Ø§Ø²Ú¯Ø´Øª Ø¨Ù‡ Ù…Ø­ØµÙˆÙ„Ø§Øª
              </Link>
            </div>

            {product.brand?.description ? (
              <div className="mt-5 rounded-2xl border border-brand-line bg-brand-ivory p-5">
                <h2 className="mb-2 text-sm font-semibold text-brand-brown">
                  Ø¯Ø±Ø¨Ø§Ø±Ù‡ Ø¨Ø±Ù†Ø¯ {product.brand.name}
                </h2>
                <p className="text-sm leading-7 text-brand-muted">
                  {product.brand.description}
                </p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
