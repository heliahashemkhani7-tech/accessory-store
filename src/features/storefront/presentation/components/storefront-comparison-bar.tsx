"use client";

import Link from "next/link";
import { ArrowLeft, GitCompareArrows, X } from "lucide-react";
import { useProductComparison } from "../hooks/use-product-comparison";

export function StorefrontComparisonBar() {
  const { items, remove, clear } = useProductComparison();

  if (items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-3 z-[60] px-3 sm:bottom-5">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-line bg-brand-ivory/95 p-3 shadow-xl backdrop-blur-md">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-rose-gold-soft text-brand-rose-gold">
            <GitCompareArrows size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              مقایسه محصولات
              <span className="mr-2 text-brand-rose-gold">
                {items.length} از ۴
              </span>
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {items.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex max-w-40 items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] text-foreground"
                >
                  <span className="truncate">{item.slug}</span>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label="حذف محصول از مقایسه"
                    className="shrink-0 text-brand-muted hover:text-red-600"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={clear}
            className="rounded-full px-3 py-2 text-xs text-brand-muted transition-colors hover:bg-brand-rose-gold-soft"
          >
            پاک‌کردن همه
          </button>
          <Link
            href="/compare"
            className="inline-flex items-center gap-2 rounded-full bg-brand-olive px-4 py-2.5 text-xs font-medium text-brand-ivory transition-opacity hover:opacity-90"
          >
            مشاهده مقایسه
            <ArrowLeft size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}