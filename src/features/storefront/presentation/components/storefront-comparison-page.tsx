"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  GitCompareArrows,
  ShoppingBag,
  X,
} from "lucide-react";
import { useProductComparison } from "@/features/storefront/presentation/hooks/use-product-comparison";
import {
  useStorefrontProductDetails,
  type StorefrontProductDetails,
} from "@/features/storefront/presentation/hooks/use-storefront-product-details";

type ComparisonRow = {
  label: string;
  values: string[];
  group: "base" | "specification" | "attribute" | "variant";
};

function formatPrice(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function ComparisonLoader({
  slug,
  onLoaded,
}: {
  slug: string;
  onLoaded: (product: StorefrontProductDetails) => void;
}) {
  const { data } = useStorefrontProductDetails(slug);

  useEffect(() => {
    if (data) onLoaded(data);
  }, [data, onLoaded]);

  return null;
}

function ComparisonValue({
  value,
  different,
}: {
  value: string;
  different: boolean;
}) {
  return (
    <div
      className={`rounded-xl px-3 py-3 text-sm leading-7 transition-colors ${
        different
          ? "border border-brand-rose-gold/20 bg-brand-rose-gold-soft/40 text-foreground"
          : "border border-transparent bg-brand-surface/50 text-brand-muted"
      }`}
    >
      <div className="flex items-start gap-2">
        {different && (
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-rose-gold" />
        )}
        <span className="min-w-0 break-words whitespace-pre-line">
          {value || "—"}
        </span>
      </div>
    </div>
  );
}

export default function ComparePage() {
  const { items, remove, clear } = useProductComparison();
  const [details, setDetails] = useState<Record<string, StorefrontProductDetails>>({});

  const onLoaded = useCallback((product: StorefrontProductDetails) => {
    setDetails((current) => {
      if (current[product.slug]?.id === product.id) return current;
      return { ...current, [product.slug]: product };
    });
  }, []);

  const products = useMemo(
    () =>
      items
        .map((item) => details[item.slug])
        .filter((item): item is StorefrontProductDetails => Boolean(item)),
    [items, details],
  );

  const rows = useMemo<ComparisonRow[]>(() => {
    if (products.length === 0) return [];

    const result: ComparisonRow[] = [
      {
        label: "دسته‌بندی",
        group: "base",
        values: products.map((product) => product.category.name),
      },
      {
        label: "برند",
        group: "base",
        values: products.map((product) => product.brand?.name ?? "بدون برند"),
      },
      {
        label: "محدوده قیمت",
        group: "base",
        values: products.map((product) =>
          product.priceRange.min === product.priceRange.max
            ? formatPrice(product.priceRange.min)
            : `${formatPrice(product.priceRange.min)} تا ${formatPrice(product.priceRange.max)}`,
        ),
      },
      {
        label: "وضعیت تخفیف",
        group: "base",
        values: products.map((product) =>
          product.variants.some((variant) => variant.hasDiscount)
            ? "دارای تخفیف"
            : "بدون تخفیف",
        ),
      },
      {
        label: "وضعیت موجودی",
        group: "base",
        values: products.map((product) =>
          product.inStock ? "موجود" : "ناموجود",
        ),
      },
      {
        label: "تعداد موجود",
        group: "base",
        values: products.map((product) =>
          new Intl.NumberFormat("fa-IR").format(
            product.variants.reduce(
              (sum, variant) => sum + variant.availableQuantity,
              0,
            ),
          ),
        ),
      },
    ];

    const specificationNames = Array.from(
      new Set(
        products.flatMap((product) =>
          product.specifications.map((specification) => specification.name),
        ),
      ),
    );

    for (const name of specificationNames) {
      result.push({
        label: name,
        group: "specification",
        values: products.map(
          (product) =>
            product.specifications.find((item) => item.name === name)?.value ??
            "—",
        ),
      });
    }

    const attributeNames = Array.from(
      new Set(
        products.flatMap((product) =>
          product.attributes.map((attribute) => attribute.name),
        ),
      ),
    );

    for (const name of attributeNames) {
      result.push({
        label: name,
        group: "attribute",
        values: products.map((product) => {
          const attribute = product.attributes.find(
            (item) => item.name === name,
          );
          return (
            attribute?.values.map((item) => item.value).join("، ") || "—"
          );
        }),
      });
    }

    result.push({
      label: "ترکیب تنوع‌ها",
      group: "variant",
      values: products.map((product) =>
        product.variants
          .map((variant) => {
            const combination = variant.attributes
              .map(
                (attribute) =>
                  `${attribute.attributeName}: ${attribute.value}`,
              )
              .join("، ");

            return `${combination || variant.name} — ${formatPrice(variant.price)} — موجودی: ${new Intl.NumberFormat("fa-IR").format(variant.availableQuantity)}`;
          })
          .join("\n"),
      ),
    });

    return result;
  }, [products]);

  const allLoaded = items.length > 0 && products.length === items.length;

  const groups = [
    { key: "base", title: "اطلاعات محصول", subtitle: "اطلاعات اصلی و وضعیت فروش" },
    { key: "specification", title: "مشخصات محصول", subtitle: "جزئیات و ویژگی‌های فنی" },
    { key: "attribute", title: "ویژگی‌های انتخابی", subtitle: "رنگ، جنس و سایر تنوع‌ها" },
    { key: "variant", title: "تنوع و قیمت", subtitle: "ترکیب گزینه‌ها و موجودی هر تنوع" },
  ] as const;

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <Link
              href="/products"
              className="mb-6 inline-flex items-center gap-2 text-xs text-brand-muted transition-colors hover:text-brand-olive"
            >
              <ArrowRight size={14} />
              بازگشت به محصولات
            </Link>

            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-9 bg-brand-rose-gold" />
              <span className="text-[10px] font-medium tracking-[0.28em] text-brand-rose-gold">
                GEMMA / PRODUCT SELECTION
              </span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#34312E] sm:text-4xl">
              مقایسه محصولات
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-brand-muted">
              جزئیات محصولات را با دقت بررسی کنید و انتخابی متناسب با سلیقه خود داشته باشید.
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-white/70 px-5 py-3 text-xs text-brand-muted transition-all hover:border-brand-rose-gold/50 hover:text-brand-olive"
            >
              <X size={14} />
              پاک‌کردن مقایسه
            </button>
          )}
        </header>

        {items.map((item) => (
          <ComparisonLoader
            key={item.id}
            slug={item.slug}
            onLoaded={onLoaded}
          />
        ))}

        {items.length === 0 ? (
          <section className="rounded-[2rem] border border-dashed border-brand-line bg-white/60 px-5 py-20 text-center">
            <GitCompareArrows
              className="mx-auto mb-5 text-brand-rose-gold"
              size={42}
              strokeWidth={1.3}
            />
            <h2 className="text-xl font-medium text-[#34312E]">
              هنوز محصولی برای مقایسه انتخاب نشده
            </h2>
            <p className="mt-3 text-sm text-brand-muted">
              از کارت محصولات، گزینه مقایسه را انتخاب کنید.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-olive px-6 py-3 text-sm text-brand-ivory transition-all hover:opacity-90"
            >
              <ShoppingBag size={16} />
              مشاهده محصولات
            </Link>
          </section>
        ) : !allLoaded ? (
          <div className="rounded-2xl border border-brand-line bg-white/70 p-10 text-center text-sm text-brand-muted">
            در حال دریافت اطلاعات محصولات...
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="text-xs text-brand-muted">
                {new Intl.NumberFormat("fa-IR").format(products.length)} محصول انتخاب شده
              </p>
              <span className="text-[10px] tracking-wider text-brand-rose-gold">
                SIDE BY SIDE COMPARISON
              </span>
            </div>

            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {products.map((product, productIndex) => {
                const productRows = rows.map((row) => {
                  const normalized = new Set(
                    row.values.map((value) => value.trim()),
                  );
                  return {
                    ...row,
                    value: row.values[productIndex] ?? "—",
                    different: normalized.size > 1,
                  };
                });

                return (
                  <article
                    key={product.id}
                    className="group min-w-0 overflow-hidden rounded-[1.65rem] border border-[#EAE3DC] bg-white shadow-[0_8px_35px_rgba(74,57,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(74,57,42,0.08)]"
                  >
                    <div className="relative border-b border-[#F0EAE4] bg-[#F7F3EE] p-4">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.15rem] bg-white">
                        {product.images[0]?.url ? (
                          <Image
                            src={product.images[0].url}
                            alt={product.images[0].alt || product.name}
                            fill
                            sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 25vw"
                            className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-brand-muted">
                            <ShoppingBag size={32} strokeWidth={1} />
                          </div>
                        )}
                      </div>

                      <span className="absolute right-7 top-7 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-[10px] text-brand-olive backdrop-blur">
                        GEMMA SELECT
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="min-h-[82px]">
                        <h2 className="line-clamp-2 text-base font-semibold leading-7 text-[#34312E]">
                          {product.name}
                        </h2>
                        <p className="mt-2 text-xs text-brand-muted">
                          {product.category.name}
                        </p>
                      </div>

                      <div className="mt-4 border-y border-[#F0EAE4] py-4">
                        <p className="mb-1 text-[10px] text-brand-muted">
                          قیمت محصول
                        </p>
                        <p className="text-lg font-semibold tracking-tight text-brand-olive">
                          {product.priceRange.min === product.priceRange.max
                            ? formatPrice(product.priceRange.min)
                            : `${formatPrice(product.priceRange.min)} تا ${formatPrice(product.priceRange.max)}`}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            product.inStock ? "text-emerald-700" : "text-red-600"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              product.inStock ? "bg-emerald-600" : "bg-red-500"
                            }`}
                          />
                          {product.inStock ? "موجود در انبار" : "ناموجود"}
                        </span>

                        <button
                          type="button"
                          onClick={() => remove(product.id)}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-brand-muted transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <X size={13} />
                          حذف
                        </button>
                      </div>

                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#34312E] px-4 py-3 text-xs text-white transition-colors hover:bg-brand-olive"
                      >
                        مشاهده محصول
                        <ArrowRight size={13} />
                      </Link>
                    </div>

                    <div className="border-t border-[#EEE7E0] px-4 py-5">
                      {groups.map((group) => {
                        const groupRows = productRows.filter(
                          (row) => row.group === group.key,
                        );

                        if (groupRows.length === 0) return null;

                        return (
                          <section
                            key={group.key}
                            className="mb-6 last:mb-0"
                          >
                            <div className="mb-3">
                              <h3 className="text-xs font-semibold text-[#49423C]">
                                {group.title}
                              </h3>
                              <p className="mt-1 text-[10px] text-brand-muted">
                                {group.subtitle}
                              </p>
                            </div>

                            <div className="space-y-2">
                              {groupRows.map((row) => (
                                <div key={row.label} className="min-w-0">
                                  <p className="mb-1.5 text-[10px] text-brand-muted">
                                    {row.label}
                                  </p>
                                  <ComparisonValue
                                    value={row.value}
                                    different={row.different}
                                  />
                                </div>
                              ))}
                            </div>
                          </section>
                        );
                      })}
                    </div>
                  </article>
                );
              })}

              {items.length < 4 && (
                <Link
                  href="/products"
                  className="flex min-h-[280px] flex-col items-center justify-center rounded-[1.65rem] border border-dashed border-[#DCCFC2] bg-white/35 p-7 text-center transition-all hover:border-brand-rose-gold hover:bg-white/70"
                >
                  <span className="mb-4 flex size-12 items-center justify-center rounded-full border border-brand-rose-gold/30 text-brand-rose-gold">
                    <ShoppingBag size={19} strokeWidth={1.4} />
                  </span>
                  <span className="text-sm font-medium text-[#49423C]">
                    افزودن محصول دیگر
                  </span>
                  <span className="mt-2 text-xs text-brand-muted">
                    مقایسه را کامل‌تر کنید
                  </span>
                </Link>
              )}
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-brand-muted">
              <Check size={13} className="text-brand-rose-gold" />
              تفاوت ویژگی‌ها با تأکید ظریف مشخص شده‌اند.
            </div>
          </>
        )}
      </div>
    </main>
  );
}