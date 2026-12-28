"use client";

import { ProductQuickView } from "./product-quick-view";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { StorefrontProduct } from "@/features/storefront/presentation/hooks/use-storefront-products";
import { StorefrontProductCardActions } from "@/features/storefront/presentation/components/storefront-product-card-actions";

type ProductCardSummary = Pick<
  StorefrontProduct,
  | "id"
  | "name"
  | "slug"
  | "categoryName"
  | "brand"
  | "image"
  | "price"
  | "compareAtPrice"
  | "hasDiscount"
  | "inStock"
  | "badges"
>;

type ProductCardProps =
  | {
      product: StorefrontProduct;
      showActions: true;
      isAuthenticated: boolean;
      userId?: string;
    }
  | {
      product: ProductCardSummary;
      showActions?: false;
      isAuthenticated?: boolean;
      userId?: string;
    };

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${tomanFormatter.format(price)} تومان`;
}

export function ProductCard(props: ProductCardProps) {
  const router = useRouter();
  const { product, isAuthenticated = false, userId } = props;

  function handleCardClick(event: React.MouseEvent<HTMLElement>) {
    const target = event.target;

    if (
      target instanceof Element &&
      target.closest(
        "a, button, input, select, textarea, [role='button']",
      )
    ) {
      return;
    }

    router.push(`/products/${product.slug}`);
  }

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter") {
      event.preventDefault();
      router.push(`/products/${product.slug}`);
    }
  }

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`مشاهده جزئیات ${product.name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className="flex h-full min-w-0 flex-col cursor-pointer rounded-2xl border border-brand-line bg-card p-2.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-olive sm:p-3 lg:p-4"
    >
      <div className="relative mb-3 block aspect-square overflow-hidden rounded-xl bg-brand-muted-surface">
        <ProductQuickView slug={product.slug} isAuthenticated={isAuthenticated} userId={userId} />
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-brand-muted">
            تصویر محصول موجود نیست
          </span>
        )}
      </div>

      {product.badges?.length ? (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {product.badges.map((badge) => {
            const label =
              badge === "NEW" ? "جدید" :
              badge === "BEST_SELLER" ? "پرفروش" :
              badge === "FEATURED" ? "ویژه" : null;

            if (!label) return null;

            return (
              <span
                key={badge}
                className="rounded-full border border-brand-rose-gold/30 bg-brand-rose-gold-soft px-2.5 py-1 text-[10px] font-medium text-brand-rose-gold"
              >
                {label}
              </span>
            );
          })}
        </div>
      ) : null}
      {product.hasDiscount || !product.inStock ? (
        <div className="mb-2 flex min-h-5 items-center justify-between gap-2">
          {product.hasDiscount ? (
            <span className="rounded-full bg-brand-rose-gold-soft px-2.5 py-0.5 text-[10px] font-medium text-brand-rose-gold">{product.compareAtPrice !== null && product.compareAtPrice > product.price ? `${Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}٪ تخفیف` : "تخفیف"}</span>
          ) : null}
          {!product.inStock ? (
            <span className="text-[10px] text-brand-danger">ناموجود</span>
          ) : null}
        </div>
      ) : null}

      <p className="mb-1 text-[11px] text-brand-muted">
        {product.categoryName}
      </p>

      {product.brand ? (
        <Link
          href={`/products?brandId=${encodeURIComponent(product.brand.id)}`}
          onClick={(event) => event.stopPropagation()}
          className="mb-2 inline-flex max-w-full items-center gap-1.5 text-[10px] text-brand-rose-gold transition-colors hover:text-brand-brown"
        >
          {product.brand.logo ? (
            <Image
              src={product.brand.logo}
              alt=""
              width={20}
              height={20}
              unoptimized
              className="size-5 rounded-full border border-brand-line object-contain"
            />
          ) : null}
          <span className="truncate">{product.brand.name}</span>
        </Link>
      ) : null}

      <p className="line-clamp-2 text-[13px] font-medium leading-6 text-foreground transition-colors hover:text-brand-rose-gold">
        {product.name}
      </p>

      {"showActions" in props && props.showActions ? (
        <StorefrontProductCardActions
          product={props.product}
          isAuthenticated={props.isAuthenticated}
          userId={props.userId}
        />
      ) : (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-xs font-semibold text-foreground">
              {formatPrice(product.price)}
            </span>

            {product.compareAtPrice !== null &&
            product.compareAtPrice > product.price ? (
              <span className="text-[10px] text-brand-muted line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
            {product.hasDiscount &&
            product.compareAtPrice !== null &&
            product.compareAtPrice > product.price ? (
              <span className="w-full text-[10px] font-medium text-brand-rose-gold">
                {formatPrice(product.compareAtPrice - product.price)} سود شما
              </span>
            ) : null}
            {product.hasDiscount &&
            product.compareAtPrice !== null &&
            product.compareAtPrice > product.price ? (
              <span className="w-full text-[10px] font-medium text-brand-rose-gold">
                {formatPrice(product.compareAtPrice - product.price)} به نفع شما
              </span>
            ) : null}
          </div>
        </>
      )}
    </article>
  );
}
