"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Eye, LoaderCircle, Package, ShoppingBag } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { StorefrontProductCardActions } from "@/features/storefront/presentation/components/storefront-product-card-actions";
import { useStorefrontProductDetails } from "@/features/storefront/presentation/hooks/use-storefront-product-details";
import type { StorefrontProduct } from "@/features/storefront/presentation/hooks/use-storefront-products";

type Props = {
  slug: string;
  isAuthenticated?: boolean;
  userId?: string;
};

function toStorefrontProduct(
  details: NonNullable<ReturnType<typeof useStorefrontProductDetails>["data"]>,
): StorefrontProduct {
  const primaryImage =
    details.images.find((image) => image.isPrimary) ?? details.images[0];

  return {
    id: details.id,
    name: details.name,
    slug: details.slug,
    categoryName: details.category.name,
    brand: details.brand
      ? {
          id: details.brand.id,
          name: details.brand.name,
          slug: details.brand.slug,
          logo: details.brand.logo,
        }
      : null,
    image: primaryImage
      ? { url: primaryImage.url, alt: primaryImage.alt || details.name }
      : null,
    price: details.priceRange.min,
    compareAtPrice: null,
    hasDiscount: details.variants.some((variant) => variant.hasDiscount),
    inStock: details.inStock,
    attributes: details.attributes,
    variants: details.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      name: variant.name,
      price: variant.price,
      regularPrice: variant.regularPrice,
      compareAtPrice: variant.compareAtPrice,
      hasDiscount: variant.hasDiscount,
      availableQuantity: variant.availableQuantity,
      attributes: variant.attributes,
      attributeValueIds: variant.attributes.map((attribute) => ({
        attributeId: attribute.attributeId,
        valueId: attribute.valueId,
      })),
    })),
  };
}

export function ProductQuickView({
  slug,
  isAuthenticated = false,
  userId,
}: Props) {
  const [open, setOpen] = useState(false);

  const {
    data: product,
    isLoading,
    isError,
  } = useStorefrontProductDetails(open ? slug : "");

  const cartProduct = product ? toStorefrontProduct(product) : null;

  return (
    <>
      <button
        type="button"
        aria-label="مشاهده سریع محصول"
        title="مشاهده سریع"
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        className="absolute left-3 top-3 z-10 flex size-9 items-center justify-center rounded-full border border-white/70 bg-white/90 text-brand-olive shadow-sm backdrop-blur transition hover:bg-brand-olive hover:text-white"
      >
        <Eye size={17} strokeWidth={1.7} />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton
          className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-3xl overflow-y-auto rounded-3xl border border-brand-line bg-brand-ivory p-0 text-foreground shadow-2xl sm:w-[calc(100%-3rem)]"
        >
          {isLoading ? (
            <div className="flex min-h-80 items-center justify-center">
              <LoaderCircle className="size-8 animate-spin text-brand-rose-gold" />
            </div>
          ) : isError || !product || !cartProduct ? (
            <div className="flex min-h-80 flex-col items-center justify-center gap-3 p-8 text-center">
              <Package className="size-9 text-brand-muted" />
              <p className="text-sm text-brand-muted">
                دریافت اطلاعات محصول امکان‌پذیر نیست.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-brand-line px-5 py-2 text-sm"
              >
                بستن
              </button>
            </div>
          ) : (
            <div className="grid gap-6 p-5 sm:p-7  md:grid-cols-1 md:gap-8 md:p-8 lg:gap-10 lg:p-9">
              <div className="min-w-0 space-y-3 ">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-brand-muted-surface ">
                  {product.images.length > 0 ? (
                    <Image
                      src={
                        product.images.find((image) => image.isPrimary)?.url ??
                        product.images[0].url
                      }
                      alt={product.images[0].alt || product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 90vw, 45vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-brand-muted">
                      تصویر محصول موجود نیست
                    </div>
                  )}
                </div>

                {product.images.length > 1 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {product.images.slice(0, 4).map((image) => (
                      <div
                        key={image.id}
                        className="relative aspect-square overflow-hidden rounded-xl border border-brand-line bg-white/50"
                      >
                        <Image
                          src={image.thumbnailUrl || image.url}
                          alt={image.alt || product.name}
                          fill
                          unoptimized
                          sizes="100px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="flex min-w-0 flex-col ">
                <DialogHeader className="gap-3 text-right">
                  <p className="text-xs font-medium tracking-wide text-brand-rose-gold">
                    {product.category.name}
                    {product.brand ? ` / ${product.brand.name}` : ""}
                  </p>

                  <DialogTitle className="text-xl leading-9 text-brand-brown">
                    {product.name}
                  </DialogTitle>

                  <DialogDescription className="text-right leading-7">
                    {product.description || "توضیحاتی برای این محصول ثبت نشده است."}
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                  <span className={product.inStock ? "text-brand-olive" : "text-red-600"}>
                    {product.inStock ? "موجود" : "ناموجود"}
                  </span>
                  <span className="text-brand-muted">•</span>
                  <span className="text-brand-muted">
                    {product.variants.length} تنوع محصول
                  </span>
                </div>

                <div className="mt-5 rounded-2xl border border-brand-line bg-white/70 p-4">
                  <StorefrontProductCardActions
                    product={cartProduct}
                    isAuthenticated={isAuthenticated}
                    userId={userId}
                  />
                </div>

                {product.specifications.length > 0 ? (
                  <div className="mt-5 space-y-3">
                    <h3 className="text-sm font-semibold text-brand-brown">
                      مشخصات محصول
                    </h3>

                    <div className="divide-y divide-brand-line rounded-xl border border-brand-line bg-white/50 px-3">
                      {product.specifications
                        .slice()
                        .sort((a, b) => a.sortOrder - b.sortOrder)
                        .map((specification) => (
                          <div
                            key={specification.id}
                            className="flex items-center justify-between gap-3 py-3 text-xs"
                          >
                            <span className="text-brand-muted">
                              {specification.name}
                            </span>
                            <span className="text-left font-medium">
                              {specification.value}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : null}

                <Link
                  href={`/products/${product.slug}`}
                  onClick={() => setOpen(false)}
                  className="mt-5 flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-olive px-5 py-3 text-sm font-medium text-brand-olive transition hover:bg-brand-olive hover:text-brand-ivory"
                >
                  <ShoppingBag size={17} />
                  مشاهده صفحه کامل محصول
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}



