"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { InventoryManagement } from "./inventory-management";
import { useInventories } from "../hooks/use-inventory";

const PAGE_SIZE = 10;

const inputClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export function InventoryListManagement() {
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<{
    id: string;
    productName: string;
    variantName: string | null;
    sku: string;
  } | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useInventories({
    search: search.trim() || undefined,
    lowStockOnly: lowStockOnly || undefined,
    page,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    if (isError) {
      toast.error(
        error instanceof Error
          ? error.message
          : "دریافت اطلاعات موجودی با مشکل مواجه شد.",
      );
    }
  }, [isError, error]);
  const totalPages = Math.max(
    1,
    Math.ceil((data?.total ?? 0) / PAGE_SIZE),
  );

  function resetFilters() {
    setSearch("");
    setLowStockOnly(false);
    setPage(1);
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت موجودی</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            مشاهده و کنترل موجودی محصولات و واریانت‌های فروشگاه
          </p>
        </div>

        <div className="rounded-lg border bg-background px-4 py-2 text-sm">
          تعداد کل موارد:
          <strong className="mr-2">
            {formatNumber(data?.total ?? 0)}
          </strong>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border bg-background p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="inventory-search" className="text-sm font-medium">
              جست‌وجوی محصول یا واریانت
            </label>

            <input
              id="inventory-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="نام محصول، نام واریانت یا SKU..."
              className={inputClass}
            />
          </div>

          <div className="flex items-end">
            <label className="flex h-10 cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(event) => {
                  setLowStockOnly(event.target.checked);
                  setPage(1);
                }}
                className="size-4 rounded border-input accent-primary"
              />
              نمایش موارد نیازمند رسیدگی
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 rounded-md border px-4 text-sm transition hover:bg-muted"
          >
            پاک کردن فیلترها
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت اطلاعات موجودی...
          </div>
        ) : isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? error.message
                : "دریافت اطلاعات موجودی با مشکل مواجه شد."}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش مجدد
            </button>
          </div>
        ) : !data?.items.length ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            موردی با این مشخصات پیدا نشد.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">محصول</th>
                    <th className="px-4 py-3 font-medium">واریانت</th>
                    <th className="px-4 py-3 font-medium">SKU</th>
                    <th className="px-4 py-3 font-medium">موجودی کل</th>
                    <th className="px-4 py-3 font-medium">رزروشده</th>
                    <th className="px-4 py-3 font-medium">قابل فروش</th>
                    <th className="px-4 py-3 font-medium">حد هشدار</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {data.items.map((item) => (
                    <tr key={item.variantId} className="transition hover:bg-muted/30">
                      <td className="px-4 py-4 font-medium">
                        {item.productName}
                      </td>

                      <td className="px-4 py-4">
                        {item.variantName || "—"}
                      </td>

                      <td className="px-4 py-4 font-mono text-xs text-muted-foreground">
                        {item.sku}
                      </td>

                      <td className="px-4 py-4 tabular-nums">
                        {formatNumber(item.quantity)}
                      </td>

                      <td className="px-4 py-4 tabular-nums">
                        {formatNumber(item.reservedQuantity)}
                      </td>

                      <td className="px-4 py-4 font-medium tabular-nums">
                        {formatNumber(item.availableQuantity)}
                      </td>

                      <td className="px-4 py-4 tabular-nums">
                        {formatNumber(item.lowStockThreshold)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            !item.hasInventory
                              ? "bg-muted text-muted-foreground"
                              : item.isLowStock
                                ? "bg-amber-100 text-amber-800"
                                : "bg-green-100 text-green-800"
                          }`}
                        >
                          {!item.hasInventory
                            ? "ثبت‌نشده"
                            : item.isLowStock
                              ? "موجودی کم"
                              : "موجودی مناسب"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedVariant({
                              id: item.variantId,
                              productName: item.productName,
                              variantName: item.variantName,
                              sku: item.sku,
                            })
                          }
                          className="rounded-md px-3 py-1.5 text-xs text-primary transition hover:bg-primary/10"
                        >
                          مدیریت موجودی
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4">
              <span className="text-sm text-muted-foreground">
                صفحه {formatNumber(page)} از {formatNumber(totalPages)} —{" "}
                {formatNumber(data.total)} مورد
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  قبلی
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <Dialog
        open={Boolean(selectedVariant)}
        onOpenChange={(open) => {
          if (!open) setSelectedVariant(null);
        }}
      >
        <DialogContent
          dir="rtl"
          className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
        >
          <DialogHeader>
            <DialogTitle>مدیریت موجودی واریانت</DialogTitle>
            <DialogDescription>
              {selectedVariant && (
                <>
                  {selectedVariant.productName}
                  {selectedVariant.variantName
                    ? ` — ${selectedVariant.variantName}`
                    : ""}
                  {" | "}
                  SKU: {selectedVariant.sku}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {selectedVariant && (
            <InventoryManagement
              variantId={selectedVariant.id}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}