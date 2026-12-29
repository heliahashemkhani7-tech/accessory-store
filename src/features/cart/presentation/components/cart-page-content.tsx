"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";


import { Skeleton } from "@/components/ui/skeleton";

import { useCart } from "../hooks/use-cart";
import { SavedCartsPanel } from "./saved-carts-panel";

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${tomanFormatter.format(price)} تومان`;
}

function CartLoading() {
  return (
    <div className="space-y-5">
      {[1, 2].map((item) => (
        <div
          key={item}
          className="flex gap-4 rounded-2xl border border-brand-line bg-brand-ivory p-4"
        >
          <Skeleton className="size-24 shrink-0 rounded-xl sm:size-28" />
          <div className="flex flex-1 flex-col gap-3 py-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-auto h-5 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CartPageContent({ isAuthenticated, userId }: { isAuthenticated: boolean; userId?: string }) {
  const [activeTab, setActiveTab] = useState<"current" | "saved">("current");

  const {
    cartQuery,
    updateItem,
    removeItem,
    clearCart,
    saveCart,
    isSavingCart,
    isUpdating,
    isRemoving,
    isClearing,
  } = useCart(isAuthenticated, userId);

  if (cartQuery.isPending) {
    return (
      <main className="min-h-[65vh] bg-brand-cream px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--content-max-width)]">
          <h1 className="mb-8 text-2xl font-semibold text-brand-brown">
            سبد خرید
          </h1>
          <CartLoading />
        </div>
      </main>
    );
  }

  if (cartQuery.isError || !cartQuery.data) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-brand-cream px-4 py-12">
        <div
          role="alert"
          className="w-full max-w-lg rounded-2xl border border-brand-line bg-brand-ivory p-8 text-center"
        >
          <h1 className="text-lg font-semibold text-brand-brown">
            دریافت سبد خرید ممکن نشد
          </h1>
          <p className="mt-3 text-sm leading-7 text-brand-muted">
            {cartQuery.error?.message ||
              "در دریافت اطلاعات سبد خرید مشکلی پیش آمد."}
          </p>
          <button
            type="button"
            onClick={() => cartQuery.refetch()}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-brand-olive px-6 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
          >
            تلاش دوباره
          </button>
        </div>
      </main>
    );
  }

  const cart = cartQuery.data;
  const hasUnavailableItems = cart.items.some((item) => !item.isAvailable);

  return (
    <main className="min-h-[65vh] bg-brand-cream px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs tracking-[0.2em] text-brand-rose-gold">
              GEMMA COLLECTION
            </p>
            <h1 className="text-2xl font-semibold text-brand-brown sm:text-3xl">
              سبد خرید
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              {tomanFormatter.format(cart.totalItems)} کالا در سبد خرید شما
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm text-brand-olive transition-colors hover:text-brand-rose-gold"
          >
            ادامه خرید
            <ArrowLeft size={16} />
          </Link>
        </div>

        <div className="mb-6 flex gap-2 border-b border-brand-line">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "current"}
            onClick={() => setActiveTab("current")}
            className={`border-b-2 px-5 py-3 text-sm transition-colors ${
              activeTab === "current"
                ? "border-brand-rose-gold text-brand-rose-gold"
                : "border-transparent text-brand-muted"
            }`}
          >
            سبد خرید فعلی
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "saved"}
            onClick={() => setActiveTab("saved")}
            className={`border-b-2 px-5 py-3 text-sm transition-colors ${
              activeTab === "saved"
                ? "border-brand-rose-gold text-brand-rose-gold"
                : "border-transparent text-brand-muted"
            }`}
          >
            سبدهای ذخیره‌شده
          </button>
        </div>

        {activeTab === "saved" ? (
          <SavedCartsPanel isAuthenticated={isAuthenticated} />
        ) : (
        <>
        {cart.items.length === 0 ? (
          <section className="rounded-2xl border border-brand-line bg-brand-ivory px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-muted-surface text-brand-olive">
              <ShoppingBag size={28} />
            </div>
            <h2 className="mt-6 text-lg font-semibold text-brand-brown">
              سبد خرید شما خالی است
            </h2>
            <p className="mt-3 text-sm leading-7 text-brand-muted">
              می‌توانید با مشاهده محصولات GEMMA، خرید خود را شروع کنید.
            </p>
            <Link
                href="/products"
                className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-brand-olive px-8 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
              >
              مشاهده محصولات
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="min-w-0 space-y-4" aria-label="محصولات سبد خرید">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={isSavingCart || cart.items.length === 0}
                  onClick={() => saveCart()}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-rose-gold px-4 py-2 text-xs text-brand-rose-gold transition-colors hover:bg-brand-rose-gold/10 disabled:opacity-50"
                >
                  <span aria-hidden="true">♡</span>
                  ذخیره برای بعد
                </button>

                <button
                  type="button"
                  disabled={isClearing}
                  onClick={() => clearCart()}
                  className="inline-flex items-center gap-2 text-xs text-brand-danger transition-opacity hover:opacity-70 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  خالی‌کردن سبد خرید
                </button>
              </div>
              {cart.items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-brand-line bg-brand-ivory p-4 sm:p-5"
                >
                  <div className="flex gap-4 sm:gap-5">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-brand-muted-surface sm:size-28"
                      aria-label={`مشاهده ${item.productName}`}
                    >
                      {item.productImage ? (
                        <Image
                          src={
                            item.productImage.thumbnailUrl ||
                            item.productImage.url
                          }
                          alt={item.productImage.alt}
                          fill
                          unoptimized
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[10px] text-brand-muted">
                          بدون تصویر
                        </span>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="line-clamp-2 text-sm font-semibold leading-7 text-brand-brown">
                            {item.productName}
                          </h2>
                          {item.variantName ? (
                            <p className="mt-1 text-xs text-brand-muted">
                              {item.variantName}
                            </p>
                          ) : null}
                          <p className="mt-1 text-[11px] text-brand-muted">
                            کد کالا: {item.sku}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={isRemoving}
                          onClick={() => removeItem(item.id)}
                          aria-label={`حذف ${item.productName}`}
                          className="flex size-8 shrink-0 items-center justify-center rounded-full text-brand-muted transition-colors hover:bg-brand-danger/10 hover:text-brand-danger disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {!item.isAvailable ? (
                        <p className="mt-3 text-xs leading-6 text-brand-danger">
                          این کالا در حال حاضر با تعداد انتخاب‌شده موجود نیست.
                          {item.availableQuantity > 0
                            ? ` موجودی فعلی: ${tomanFormatter.format(item.availableQuantity)} عدد`
                            : " لطفاً آن را از سبد خرید حذف کنید."}
                        </p>
                      ) : null}

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                        <div className="flex h-9 items-center rounded-full border border-brand-line bg-white">
                          <button
                            type="button"
                            disabled={
                              isUpdating ||
                              item.quantity <= 1
                            }
                            onClick={() =>
                              updateItem({
                                itemId: item.id,
                                quantity: item.quantity - 1,
                              })
                            }
                            aria-label="کاهش تعداد"
                            className="flex size-9 items-center justify-center text-brand-brown disabled:opacity-30"
                          >
                            <Minus size={14} />
                          </button>

                          <span
                            aria-live="polite"
                            className="min-w-8 text-center text-xs font-medium tabular-nums"
                          >
                            {tomanFormatter.format(item.quantity)}
                          </span>

                          <button
                            type="button"
                            disabled={
                              isUpdating ||
                              !item.isAvailable ||
                              item.quantity >=
                                Math.min(100, item.availableQuantity)
                            }
                            onClick={() =>
                              updateItem({
                                itemId: item.id,
                                quantity: item.quantity + 1,
                              })
                            }
                            aria-label="افزایش تعداد"
                            className="flex size-9 items-center justify-center text-brand-brown disabled:opacity-30"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="text-left">
                          <p className="text-sm font-semibold text-brand-brown">
                            {formatPrice(item.subtotal)}
                          </p>
                          {item.compareAtPrice !== null &&
                          item.compareAtPrice > item.price ? (
                            <p className="mt-1 text-xs text-brand-muted line-through">
                              {formatPrice(
                                item.compareAtPrice * item.quantity,
                              )}
                            </p>
                          ) : null}
                          {item.hasActiveDirectDiscount &&
                          item.compareAtPrice !== null &&
                          item.compareAtPrice > item.price ? (
                            <p className="mt-1 text-[11px] font-medium text-brand-rose-gold">
                              {formatPrice((item.compareAtPrice - item.price) * item.quantity)} سود شما
                            </p>
                          ) : null}
                          {item.hasActiveDirectDiscount &&
                          item.compareAtPrice !== null &&
                          item.compareAtPrice > item.price ? (
                            <p className="mt-1 text-[11px] font-medium text-brand-rose-gold">
                              {formatPrice((item.compareAtPrice - item.price) * item.quantity)} سود شما
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-6 lg:sticky lg:top-24">
              <h2 className="text-base font-semibold text-brand-brown">
                خلاصه سفارش
              </h2>

              <div className="mt-6 space-y-4 border-b border-brand-line pb-5 text-sm">
                <div className="flex items-center justify-between gap-3 text-brand-muted">
                  <span>تعداد کالا</span>
                  <span className="font-medium text-brand-brown">
                    {tomanFormatter.format(cart.totalItems)} عدد
                  </span>
                </div>
          <div className="flex items-start justify-between gap-3 text-brand-muted">
            <span>زمان تقریبی آماده‌سازی کالاها</span>
            <span className="text-left font-medium text-brand-brown">
              {(() => {
                const minDays = Math.max(
                  ...cart.items.map((item) => item.preparationMinDays),
                );
                const maxDays = Math.max(
                  ...cart.items.map((item) => item.preparationMaxDays),
                );
                const formatter = new Intl.NumberFormat("fa-IR");

                return minDays === maxDays
                  ? `${formatter.format(minDays)} روز`
                  : `${formatter.format(minDays)} تا ${formatter.format(maxDays)} روز`;
              })()}
            </span>
          </div>

                <div className="flex items-center justify-between gap-3 text-brand-muted">
                  <span>جمع مبلغ کالاها</span>
                  <span className="font-medium text-brand-brown">
                    {formatPrice(cart.totalPrice)}
                  </span>
                </div>
                {cart.items.some((item) => item.hasActiveDirectDiscount) ? (
                  <div className="flex items-center justify-between gap-3 text-brand-rose-gold">
                    <span>مجموع سود شما</span>
                    <span className="font-semibold">
                      {formatPrice(
                        cart.items.reduce(
                          (total, item) =>
                            total +
                            (item.hasActiveDirectDiscount &&
                            item.compareAtPrice !== null &&
                            item.compareAtPrice > item.price
                              ? (item.compareAtPrice - item.price) * item.quantity
                              : 0),
                          0,
                        ),
                      )}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3 py-5">
                <span className="text-sm font-semibold text-brand-brown">
                  مبلغ قابل پرداخت
                </span>
                <span className="text-lg font-bold text-brand-olive">
                  {formatPrice(cart.totalPrice)}
                </span>
              </div>

              {hasUnavailableItems ? (
                <p className="rounded-xl bg-brand-danger/10 p-3 text-xs leading-6 text-brand-danger">
                  برای ادامه خرید، ابتدا کالاهای ناموجود یا دارای کمبود موجودی
                  را از سبد خرید حذف کنید.
                </p>
              ) : (
                <p className="rounded-xl bg-brand-muted-surface p-3 text-xs leading-6 text-brand-muted">
                  هزینه ارسال در مراحل بعدی خرید محاسبه خواهد شد.
                </p>
              )}

              <Link
              href={isAuthenticated ? "/shipping" : `/login?callbackUrl=${encodeURIComponent("/shipping")}`}
              aria-disabled={hasUnavailableItems}
              onClick={(event) => {
                if (hasUnavailableItems) event.preventDefault();
              }}
              className={`mt-4 flex h-12 w-full items-center justify-center rounded-full text-sm font-medium transition-colors ${
                hasUnavailableItems
                  ? "cursor-not-allowed bg-brand-muted-surface text-brand-muted"
                  : "bg-brand-olive text-brand-ivory hover:bg-brand-olive-hover"
              }`}
            >
              ادامه فرایند خرید
            </Link>
            </aside>
          </div>
        )}
        </>
        )}
      </div>
    </main>
  );
}
