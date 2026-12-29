"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { StorefrontProductDetails } from "../hooks/use-storefront-product-details";
import { ProductReviewsSection } from "./product-reviews-section";
import { RelatedProductsSection } from "./related-products-section";
import { ComplementaryProductsSection } from "./complementary-products-section";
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
  return `${tomanFormatter.format(price)} تومان`;
}

export function StorefrontProductDetails({
  product,
  isAuthenticated,
}: StorefrontProductDetailsProps) {
  const router = useRouter();
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(
    {},
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isQuickBuying, setIsQuickBuying] = useState(false);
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
        // وضعیت علاقه‌مندی در مراجعه بعدی دوباره دریافت می‌شود.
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
    setSelectedValues((current) => {
      const next = {
        ...current,
        [attributeId]: valueId,
      };

      let compatibleVariants = product.variants.filter((variant) =>
        variant.attributes.some(
          (attribute) =>
            attribute.attributeId === attributeId &&
            attribute.valueId === valueId,
        ),
      );

      for (const [otherAttributeId, otherValueId] of Object.entries(next)) {
        if (otherAttributeId === attributeId) continue;

        const matchingVariants = compatibleVariants.filter((variant) =>
          variant.attributes.some(
            (attribute) =>
              attribute.attributeId === otherAttributeId &&
              attribute.valueId === otherValueId,
          ),
        );

        if (matchingVariants.length > 0) {
          compatibleVariants = matchingVariants;
        } else {
          delete next[otherAttributeId];
        }
      }

      return next;
    });

    setQuantity(1);
  }
  function isAttributeValueAvailable(
    attributeId: string,
    valueId: string,
  ) {
    return product.variants.some((variant) =>
      variant.attributes.some(
        (attribute) =>
          attribute.attributeId === attributeId &&
          attribute.valueId === valueId,
      ),
    );
  }
  async function addToCart(quickPurchase = false) {
    if (!selectedVariant || !selectedVariant.inStock) {
      toast.error("لطفاً یک تنوع موجود از محصول را انتخاب کنید.");
      return;
    }

    if (quantity < 1 || quantity > selectedVariant.availableQuantity) {
      toast.error("تعداد انتخاب‌شده بیشتر از موجودی محصول است.");
      return;
    }

    setIsAdding(true);
    setIsQuickBuying(quickPurchase);

    try {
      if (!isAuthenticated) {
        addGuestCartItem({
          variantId: selectedVariant.id,
          productSlug: product.slug,
          quantity,
        });
      } else {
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
            result.message || "افزودن محصول به سبد خرید با مشکل مواجه شد.",
          );
        }
      }

      if (quickPurchase) {
        router.push("/shipping");
        return;
      }

      toast.success("محصول به سبد خرید اضافه شد.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "مشکلی در افزودن محصول به سبد خرید پیش آمد.",
      );
    } finally {
      setIsAdding(false);
      setIsQuickBuying(false);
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
            ? "محصول به علاقه‌مندی‌ها اضافه شد."
            : "محصول از علاقه‌مندی‌ها حذف شد.",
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
        throw new Error(result.message || "به‌روزرسانی فهرست علاقه‌مندی‌ها با مشکل مواجه شد.");
      }

      const item = result.data.items.find(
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
          : "به‌روزرسانی فهرست علاقه‌مندی‌ها با مشکل مواجه شد.",
      );
    } finally {
      setIsTogglingWishlist(false);
    }
  }
  return (
    <div className="min-h-screen bg-brand-cream px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <nav
          aria-label="مسیر صفحه"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-brand-muted"
        >
          <Link href="/" className="transition-colors hover:text-brand-rose-gold">
            خانه
          </Link>
          <ChevronLeft size={14} />
          <Link
            href="/products"
            className="transition-colors hover:text-brand-rose-gold"
          >
            محصولات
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
          <section aria-label="تصاویر محصول" className="min-w-0">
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
                  تصویر محصول موجود نیست
                </div>
              )}

              {hasSelectedVariantDiscount ? (
                <span className="absolute right-4 top-4 rounded-full bg-brand-rose-gold-soft px-4 py-2 text-xs font-medium text-brand-rose-gold">
                  {Math.round(((selectedVariant!.regularPrice - selectedVariant!.price) / selectedVariant!.regularPrice) * 100)}٪ تخفیف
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
                    aria-label={`نمایش تصویر ${index + 1}`}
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
                مجموعه‌ی GEMMA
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
                    این ترکیب از ویژگی‌های محصول موجود نیست.
                  </span>
                )}
              </div>
            </div>

            {product.description ? (
              <div className="mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-5">
                <h2 className="mb-3 text-sm font-bold text-brand-brown">
                  درباره محصول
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
                        )?.value ?? "را انتخاب کنید"}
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

            {product.specifications.length > 0 || (selectedVariant && selectedVariant.attributes.length > 0) ? (
              <section className="mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-5">
                <h2 className="mb-4 text-sm font-bold text-brand-brown">
                  مشخصات محصول
                </h2>
                <dl className="divide-y divide-brand-line/70">
                              {product.category.sizeGuide ? (
              <section className="mt-5 rounded-2xl border border-brand-line/70 bg-white/80 p-5">
                <h2 className="mb-3 text-base font-bold text-brand-brown">
                  {product.category.sizeGuide.title}
                </h2>

                {product.category.sizeGuide.description ? (
                  <p className="mb-4 whitespace-pre-line text-sm leading-7 text-brand-muted">
                    {product.category.sizeGuide.description}
                  </p>
                ) : null}

                {product.category.sizeGuide.imageUrl ? (
                  <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-xl bg-brand-ivory">
                    <Image
                      src={product.category.sizeGuide.imageUrl}
                      alt={product.category.sizeGuide.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 600px"
                      className="object-contain"
                    />
                  </div>
                ) : null}

                {product.category.sizeGuide.columns.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border border-brand-line">
                    <table className="w-full min-w-max text-sm">
                      <thead className="bg-brand-ivory">
                        <tr>
                          {product.category.sizeGuide.columns.map((column) => (
                            <th
                              key={column.key}
                              className="px-4 py-3 text-right font-semibold text-brand-brown"
                            >
                              {column.label}
                              {column.unit ? (
                                <span className="mr-1 font-normal text-brand-muted">
                                  ({column.unit})
                                </span>
                              ) : null}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-line/70">
                        {product.category.sizeGuide.rows.map((row, index) => (
                          <tr key={index}>
                            {product.category.sizeGuide!.columns.map((column) => (
                              <td
                                key={column.key}
                                className="px-4 py-3 text-brand-brown"
                              >
                                {row[column.key] ?? "—"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}

                {product.category.sizeGuide.instructions ? (
                  <div className="mt-4 rounded-xl bg-brand-ivory/70 p-4">
                    <h3 className="mb-2 text-sm font-semibold text-brand-brown">
                      راهنمای اندازه‌گیری و نکات
                    </h3>
                    <p className="whitespace-pre-line text-sm leading-7 text-brand-muted">
                      {product.category.sizeGuide.instructions}
                    </p>
                  </div>
                ) : null}
              </section>
            ) : null}
{product.specifications.map((specification) => (
                    <div
                      key={specification.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <dt className="text-sm text-brand-muted">
                        {specification.name}
                      </dt>
                      <dd className="text-sm font-semibold text-brand-brown">
                        {specification.value}
                      </dd>
                    </div>
                  ))}
                  {selectedVariant?.attributes.map((attribute) => (
                    <div
                      key={`variant-${attribute.attributeId}`}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <dt className="text-sm text-brand-muted">
                        {attribute.attributeName}
                      </dt>
                      <dd className="text-sm font-semibold text-brand-brown">
                        {attribute.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
            <div className="mt-5 rounded-2xl border border-brand-line/70 bg-brand-ivory/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium text-brand-brown">
                  وضعیت موجودی
                </span>

                {selectedVariant?.inStock ? (
                  <span className="text-sm text-brand-olive">
                    موجود · {tomanFormatter.format(selectedVariant.availableQuantity)} عدد
                  </span>
                ) : (
                  <span className="text-sm text-brand-danger">
                    ناموجود
                  </span>
                )}
              </div>

              {selectedVariant?.inStock ? (
                <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-white/80 px-3 py-3">
                  <span className="text-sm text-brand-muted">تعداد</span>

                  <div className="flex h-11 items-center rounded-xl border border-brand-line bg-white">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                      aria-label="کاهش تعداد"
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
                      aria-label="افزایش تعداد"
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
                  onClick={() => addToCart(false)}
                  className="h-12 flex-1 rounded-xl bg-brand-olive text-brand-ivory shadow-sm transition-all hover:bg-brand-olive-hover"
                >
                  <ShoppingBag size={18} />
                  {isAdding && !isQuickBuying ? "در حال افزودن..." : "افزودن به سبد خرید"}
                </Button>
                <Button
                  type="button"
                  disabled={isAdding || !selectedVariant?.inStock || !selectedVariant}
                  onClick={() => addToCart(true)}
                  className="h-12 flex-1 rounded-xl border border-brand-rose-gold bg-brand-rose-gold text-brand-ivory transition-all hover:bg-brand-rose-gold/90"
                >
                  {isQuickBuying ? "در حال انتقال..." : "خرید سریع"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  aria-label={
                    isFavorite
                      ? "حذف از علاقه‌مندی‌ها"
                      : "افزودن به علاقه‌مندی‌ها"
                  }
                  title={
                    isFavorite
                      ? "حذف از علاقه‌مندی‌ها"
                      : "افزودن به علاقه‌مندی‌ها"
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
                بازگشت به محصولات
              </Link>
            </div>

            {product.brand?.description ? (
              <div className="mt-5 rounded-2xl border border-brand-line bg-brand-ivory p-5">
                <h2 className="mb-2 text-sm font-semibold text-brand-brown">
                  درباره برند {product.brand.name}
                </h2>
                <p className="text-sm leading-7 text-brand-muted">
                  {product.brand.description}
                </p>
              </div>
            ) : null}
          </section>
        </div>

        <ProductReviewsSection
          productId={product.id}
          isAuthenticated={isAuthenticated}
        />

        <RelatedProductsSection
          currentProductId={product.id}
          categorySlug={product.category.slug}
          isAuthenticated={isAuthenticated}
        />

        <ComplementaryProductsSection
          currentProductId={product.id}
          categorySlug={product.category.slug}
          isAuthenticated={isAuthenticated}
        />
      </div>
    </div>
  );
}

