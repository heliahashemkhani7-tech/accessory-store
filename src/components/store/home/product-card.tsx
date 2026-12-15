import Image from "next/image";
import Link from "next/link";

import type { StorefrontProduct } from "@/features/storefront/presentation/hooks/use-storefront-products";
import { StorefrontProductCardActions } from "@/features/storefront/presentation/components/storefront-product-card-actions";

type ProductCardSummary = Pick<
  StorefrontProduct,
  | "id"
  | "name"
  | "slug"
  | "categoryName"
  | "image"
  | "price"
  | "compareAtPrice"
  | "hasDiscount"
  | "inStock"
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
  const { product, isAuthenticated = false, userId } = props;
  return (
    <article className="rounded-2xl border border-brand-line bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-card sm:p-5">
      <Link
        href={`/products/${product.slug}`}
        aria-label={`مشاهده ${product.name}`}
        className="relative mb-5 block aspect-[4/5] overflow-hidden rounded-xl bg-brand-muted-surface"
      >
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
      </Link>

      <div className="mb-5 flex min-h-8 items-center justify-between gap-2">
        {product.hasDiscount ? (
          <span className="rounded-full bg-brand-rose-gold-soft px-3 py-1 text-xs font-medium text-brand-rose-gold">
            تخفیف
          </span>
        ) : (
          <span />
        )}

        {!product.inStock ? (
          <span className="text-xs text-brand-danger">ناموجود</span>
        ) : null}
      </div>

      <p className="mb-2 text-xs text-brand-muted">{product.categoryName}</p>

      <Link
        href={`/products/${product.slug}`}
        className="line-clamp-2 min-h-12 text-sm font-medium leading-7 text-foreground transition-colors hover:text-brand-rose-gold"
      >
        {product.name}
      </Link>

      {"showActions" in props && props.showActions ? (
        <StorefrontProductCardActions
          product={props.product}
          isAuthenticated={props.isAuthenticated}
          userId={props.userId}
        />
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-foreground">
              {formatPrice(product.price)}
            </span>

            {product.compareAtPrice !== null &&
            product.compareAtPrice > product.price ? (
              <span className="text-xs text-brand-muted line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="mt-5 flex min-h-10 items-center justify-center rounded-full border border-brand-line text-xs font-medium text-brand-olive transition-colors hover:border-brand-olive hover:bg-brand-olive hover:text-brand-ivory"
          >
            مشاهده محصول
          </Link>
        </>
      )}
    </article>
  );
}
