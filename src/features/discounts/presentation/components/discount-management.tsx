"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  useDeactivateDiscount,
  useDiscounts,
  useUpdateDiscount,
  type Discount,
  type DiscountType,
} from "../hooks/use-discounts";

import { DiscountForm } from "./discount-form";
import { CouponManagement } from "./coupon-management";

const PAGE_SIZE = 10;

const typeLabels: Record<DiscountType, string> = {
  PERCENTAGE: "درصدی",
  FIXED_AMOUNT: "مبلغ ثابت",
};

const inputClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

function formatAmount(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("fa-IR");
}

function getDiscountValue(discount: Discount) {
  if (discount.type === "PERCENTAGE") {
    return `${formatAmount(discount.value)}٪`;
  }

  return `${formatAmount(discount.value)} تومان`;
}

function getDiscountStatus(discount: Discount) {
  const now = Date.now();
  const startsAt = new Date(discount.startsAt).getTime();
  const endsAt = new Date(discount.endsAt).getTime();

  if (!discount.isActive) {
    return {
      label: "غیرفعال",
      className: "bg-gray-100 text-gray-700",
    };
  }

  if (endsAt < now) {
    return {
      label: "پایان‌یافته",
      className: "bg-red-100 text-red-800",
    };
  }

  if (startsAt > now) {
    return {
      label: "زمان‌بندی‌شده",
      className: "bg-yellow-100 text-yellow-800",
    };
  }

  return {
    label: "فعال",
    className: "bg-green-100 text-green-800",
  };
}

export function DiscountManagement() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<DiscountType | "">("");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "true" | "false"
  >("all");

  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDiscountId, setEditingDiscountId] = useState<
    string | undefined
  >();

  const [selectedDiscount, setSelectedDiscount] =
    useState<Discount | null>(null);

  const [discountToDeactivate, setDiscountToDeactivate] =
    useState<Discount | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useDiscounts({
    search: search.trim() || undefined,
    type: type || undefined,
    isActive:
      activeFilter === "all"
        ? undefined
        : activeFilter === "true",
    page,
    limit: PAGE_SIZE,
  });

  const deactivateDiscount = useDeactivateDiscount();
  const updateDiscount = useUpdateDiscount();

  const totalPages = Math.max(
    1,
    Math.ceil((data?.total ?? 0) / PAGE_SIZE),
  );

  async function handleDeactivate() {
    if (!discountToDeactivate) return;

    try {
      await deactivateDiscount.mutateAsync(discountToDeactivate.id);

      toast.success("تخفیف با موفقیت غیرفعال شد.");
      setDiscountToDeactivate(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "غیرفعال‌سازی تخفیف با مشکل مواجه شد.",
      );
    }
  }

  async function handleActivate(discount: Discount) {
    try {
      await updateDiscount.mutateAsync({
        id: discount.id,
        input: { isActive: true },
      });

      toast.success("تخفیف با موفقیت فعال شد.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "فعال‌سازی تخفیف با مشکل مواجه شد.",
      );
    }
  }

  function resetFilters() {
    setSearch("");
    setType("");
    setActiveFilter("all");
    setPage(1);
  }

  function openCreateForm() {
    setEditingDiscountId(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(discountId: string) {
    setEditingDiscountId(discountId);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingDiscountId(undefined);
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت تخفیف‌ها و کوپن‌ها</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            ایجاد و مدیریت تخفیف‌های فروشگاه و کدهای کوپن
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-lg border bg-background px-4 py-2 text-sm">
            تعداد کل تخفیف‌ها:
            <strong className="mr-2">{data?.total ?? "—"}</strong>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground"
          >
            ایجاد تخفیف
          </button>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border bg-background p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="discount-search" className="text-sm font-medium">
              جست‌وجوی تخفیف
            </label>

            <input
              id="discount-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="نام تخفیف..."
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="discount-type-filter" className="text-sm font-medium">
              نوع تخفیف
            </label>

            <select
              id="discount-type-filter"
              value={type}
              onChange={(event) => {
                setType(event.target.value as DiscountType | "");
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="">همه انواع</option>
              <option value="PERCENTAGE">درصدی</option>
              <option value="FIXED_AMOUNT">مبلغ ثابت</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="discount-status-filter" className="text-sm font-medium">
              وضعیت
            </label>

            <select
              id="discount-status-filter"
              value={activeFilter}
              onChange={(event) => {
                setActiveFilter(
                  event.target.value as "all" | "true" | "false",
                );
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="true">فعال</option>
              <option value="false">غیرفعال</option>
            </select>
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
            در حال دریافت تخفیف‌ها...
          </div>
        ) : isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? error.message
                : "دریافت تخفیف‌ها با مشکل مواجه شد."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش مجدد
            </button>
          </div>
        ) : !data?.items.length ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            تخفیفی با این مشخصات پیدا نشد.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">نام تخفیف</th>
                    <th className="px-4 py-3 font-medium">نوع و مقدار</th>
                    <th className="px-4 py-3 font-medium">شروع</th>
                    <th className="px-4 py-3 font-medium">پایان</th>
                    <th className="px-4 py-3 font-medium">کوپن‌ها</th>
                    <th className="px-4 py-3 font-medium">دفعات استفاده</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {data.items.map((discount) => {
                    const status = getDiscountStatus(discount);

                    return (
                      <tr key={discount.id} className="hover:bg-muted/30">
                        <td className="px-4 py-4">
                          <div className="font-medium">{discount.name}</div>

                          {discount.description && (
                            <p className="mt-1 max-w-52 truncate text-xs text-muted-foreground">
                              {discount.description}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <div>{typeLabels[discount.type]}</div>
                          <div className="mt-1 font-medium">
                            {getDiscountValue(discount)}
                          </div>
                        </td>

                        <td className="px-4 py-4 text-muted-foreground">
                          {formatDate(discount.startsAt)}
                        </td>

                        <td className="px-4 py-4 text-muted-foreground">
                          {formatDate(discount.endsAt)}
                        </td>

                        <td className="px-4 py-4">
                          {formatAmount(discount.couponCount)}
                        </td>

                        <td className="px-4 py-4">
                          {formatAmount(discount.usageCount)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-wrap items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditForm(discount.id)}
                              className="rounded-md px-2.5 py-1.5 text-xs transition hover:bg-muted"
                            >
                              ویرایش
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedDiscount(discount)}
                              className="rounded-md px-2.5 py-1.5 text-xs text-primary transition hover:bg-primary/10"
                            >
                              کوپن‌ها
                            </button>

                            {discount.isActive ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setDiscountToDeactivate(discount)
                                }
                                className="rounded-md px-2.5 py-1.5 text-xs text-destructive transition hover:bg-destructive/10"
                              >
                                غیرفعال‌سازی
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={updateDiscount.isPending}
                                onClick={() => handleActivate(discount)}
                                className="rounded-md px-2.5 py-1.5 text-xs text-green-700 transition hover:bg-green-50 disabled:opacity-50"
                              >
                                فعال‌سازی
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4">
              <span className="text-sm text-muted-foreground">
                صفحه {formatAmount(page)} از {formatAmount(totalPages)} —{" "}
                {formatAmount(data.total)} تخفیف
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

      {isFormOpen && (
        <DiscountForm
          discountId={editingDiscountId}
          onClose={closeForm}
        />
      )}

      {selectedDiscount && (
        <CouponManagement
          discountId={selectedDiscount.id}
          discountName={selectedDiscount.name}
          onClose={() => setSelectedDiscount(null)}
        />
      )}

      {discountToDeactivate && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
          dir="rtl"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDiscountToDeactivate(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deactivate-discount-title"
            className="w-full max-w-md space-y-5 rounded-xl bg-background p-6 shadow-xl"
          >
            <div className="space-y-2">
              <h2
                id="deactivate-discount-title"
                className="text-lg font-semibold"
              >
                غیرفعال‌سازی تخفیف
              </h2>

              <p className="text-sm leading-6 text-muted-foreground">
                آیا از غیرفعال‌سازی تخفیف «
                {discountToDeactivate.name}» اطمینان داری؟
                این تخفیف حذف نمی‌شود و بعداً می‌توانی دوباره آن را فعال کنی.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deactivateDiscount.isPending}
                onClick={() => setDiscountToDeactivate(null)}
                className="rounded-md border px-4 py-2 text-sm disabled:opacity-50"
              >
                انصراف
              </button>

              <button
                type="button"
                disabled={deactivateDiscount.isPending}
                onClick={handleDeactivate}
                className="rounded-md bg-destructive px-4 py-2 text-sm text-destructive-foreground disabled:opacity-50"
              >
                {deactivateDiscount.isPending
                  ? "در حال انجام..."
                  : "تأیید غیرفعال‌سازی"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}