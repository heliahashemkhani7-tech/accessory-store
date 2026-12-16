"use client";

import Link from "next/link";

import { useState } from "react";
import {
  useAdminOrders,
  type AdminOrdersFilters,
} from "../hooks/use-admin-orders";
import type { OrderStatus } from "../../domain/entities/order.entity";

const PAGE_SIZE = 10;

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال آماده‌سازی",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  REFUNDED: "بازپرداخت شده",
};

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-indigo-100 text-indigo-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-100 text-gray-700",
  REFUNDED: "bg-red-100 text-red-800",
};

const statusOptions: { value: OrderStatus | ""; label: string }[] = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "PENDING", label: "در انتظار تأیید" },
  { value: "CONFIRMED", label: "تأیید شده" },
  { value: "PROCESSING", label: "در حال آماده‌سازی" },
  { value: "SHIPPED", label: "ارسال شده" },
  { value: "DELIVERED", label: "تحویل شده" },
  { value: "CANCELLED", label: "لغو شده" },
  { value: "REFUNDED", label: "بازپرداخت شده" },
];

const tomanFormatter = new Intl.NumberFormat("fa-IR");

export function AdminOrderManagement() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [page, setPage] = useState(1);

  const filters: AdminOrdersFilters = {
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
    search: search.trim() || undefined,
  };

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminOrders(filters);

  const totalPages = Math.max(
    1,
    data?.pagination.totalPages ?? 1,
  );

  function resetFilters() {
    setSearch("");
    setStatus("");
    setPage(1);
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت سفارش‌ها</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            مشاهده و پیگیری سفارش‌های ثبت‌شده مشتریان
          </p>
        </div>

        <div className="rounded-lg border bg-background px-4 py-2 text-sm">
          تعداد کل سفارش‌ها:
          <strong className="mr-2">
            {data?.pagination.totalItems.toLocaleString("fa-IR") ?? "—"}
          </strong>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border bg-background p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="order-search" className="text-sm font-medium">
              جست‌وجوی سفارش
            </label>
            <input
              id="order-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="شماره سفارش..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="order-status" className="text-sm font-medium">
              وضعیت سفارش
            </label>
            <select
              id="order-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as OrderStatus | "");
                setPage(1);
              }}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 rounded-md border px-4 text-sm transition hover:bg-muted"
          >
            پاک کردن فیلترها
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-10 rounded-md border px-4 text-sm transition hover:bg-muted disabled:opacity-50"
          >
            {isFetching ? "در حال دریافت..." : "به‌روزرسانی"}
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت سفارش‌ها...
          </div>
        ) : isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? error.message
                : "دریافت سفارش‌ها با مشکل مواجه شد."}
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
            سفارشی با این مشخصات پیدا نشد.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">شماره سفارش</th>
                    <th className="px-4 py-3 font-medium">نام گیرنده</th>
                    <th className="px-4 py-3 font-medium">شماره تماس</th>
                    <th className="px-4 py-3 font-medium">شهر</th>
                    <th className="px-4 py-3 font-medium">مبلغ کل</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">تاریخ ثبت</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {data.items.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30">
                      <td className="px-4 py-4 font-medium">
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="text-[#A66F72] transition hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        {order.shippingFullName}
                      </td>
                      <td className="px-4 py-4" dir="ltr">
                        {order.shippingPhone}
                      </td>
                      <td className="px-4 py-4">
                        {order.shippingCity}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {tomanFormatter.format(order.total)} تومان
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                        >
                          {statusLabels[order.status]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4">
              <span className="text-sm text-muted-foreground">
                صفحه {page.toLocaleString("fa-IR")} از{" "}
                {totalPages.toLocaleString("fa-IR")}
                {" — "}
                {data.pagination.totalItems.toLocaleString("fa-IR")} سفارش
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
    </div>
  );
}
