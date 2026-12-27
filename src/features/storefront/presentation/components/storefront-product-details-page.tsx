"use client";

import { useEffect } from "react";
import Link from "next/link";

import { StorefrontProductDetails } from "./storefront-product-details";
import { useStorefrontProductDetails } from "../hooks/use-storefront-product-details";
import { recordRecentlyViewedProduct } from "../hooks/use-recently-viewed-products";

type StorefrontProductDetailsPageProps = {
  slug: string;
  isAuthenticated: boolean;
};

export function StorefrontProductDetailsPage({
  slug,
  isAuthenticated,
}: StorefrontProductDetailsPageProps) {
  const productQuery = useStorefrontProductDetails(slug);

  useEffect(() => {
    const product = productQuery.data;
    if (!product) return;

    const primaryImage =
      product.images.find((image) => image.isPrimary) ?? product.images[0];

    const discountedVariant = product.variants.find(
      (variant) =>
        variant.hasDiscount &&
        variant.compareAtPrice !== null &&
        variant.compareAtPrice > variant.price,
    );

    recordRecentlyViewedProduct({
      id: product.id,
      name: product.name,
      slug: product.slug,
      categoryName: product.category.name,
      brand: product.brand
        ? {
            id: product.brand.id,
            name: product.brand.name,
            slug: product.brand.slug,
            logo: product.brand.logo,
          }
        : null,
      image: primaryImage
        ? {
            url: primaryImage.url,
            alt: primaryImage.alt || product.name,
          }
        : null,
      price: product.priceRange.min,
      compareAtPrice: discountedVariant?.compareAtPrice ?? null,
      hasDiscount: Boolean(discountedVariant),
      inStock: product.inStock,
    });
  }, [productQuery.data]);

  if (productQuery.isPending) {
    return (
      <div className="min-h-[60vh] bg-brand-cream px-4 py-16">
        <div className="mx-auto max-w-[var(--content-max-width)] animate-pulse">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="aspect-[4/5] rounded-2xl bg-brand-muted-surface" />
            <div className="space-y-5 py-4">
              <div className="h-4 w-1/3 rounded bg-brand-muted-surface" />
              <div className="h-8 w-3/4 rounded bg-brand-muted-surface" />
              <div className="h-6 w-1/2 rounded bg-brand-muted-surface" />
              <div className="mt-10 h-24 rounded-xl bg-brand-muted-surface" />
              <div className="h-12 rounded-full bg-brand-muted-surface" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (productQuery.isError || !productQuery.data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-brand-cream px-4 py-16">
        <div
          role="alert"
          className="w-full max-w-lg rounded-2xl border border-brand-line bg-brand-ivory px-6 py-12 text-center"
        >
          <h1 className="text-lg font-semibold text-brand-brown">
            دریافت اطلاعات محصول با مشکل مواجه شد.
          </h1>
          <p className="mt-3 text-sm leading-7 text-brand-muted">
            {productQuery.error?.message ||
              "محصول مورد نظر یافت نشد یا در حال حاضر در دسترس نیست."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => productQuery.refetch()}
              className="rounded-full bg-brand-olive px-6 py-3 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
            >
              تلاش مجدد
            </button>

            <Link
              href="/products"
              className="rounded-full border border-brand-line px-6 py-3 text-sm text-brand-brown transition-colors hover:border-brand-rose-gold"
            >
              بازگشت به محصولات
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <StorefrontProductDetails
      product={productQuery.data}
      isAuthenticated={isAuthenticated}
    />
  );
}