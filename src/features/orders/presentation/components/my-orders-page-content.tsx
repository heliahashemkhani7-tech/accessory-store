"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  RefreshCw,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

import type { OrderStatus } from "../../domain/entities/order.entity";
import { useMyOrders } from "../hooks/use-my-orders";

const tomanFormatter = new Intl.NumberFormat("fa-IR");

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

function formatPrice(price: number) {
  return `${tomanFormatter.format(price)} تومان`;
}

const tabs: {
  id: string;
  label: string;
  statuses?: OrderStatus[];
}[] = [
  { id: "all", label: "همه سفارش‌ها" },
  {
    id: "in-progress",
    label: "در حال انجام",
    statuses: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"],
  },
  {
    id: "completed",
    label: "تکمیل‌شده",
    statuses: ["DELIVERED"],
  },
  {
    id: "cancelled",
    label: "لغوشده",
    statuses: ["CANCELLED"],
  },
  {
    id: "refunded",
    label: "مرجوع‌شده / مستردشده",
    statuses: ["REFUNDED"],
  },
];

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأییدشده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغوشده",
  REFUNDED: "مستردشده",
};

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-sky-50 text-sky-700",
  PROCESSING: "bg-sky-50 text-sky-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
  REFUNDED: "bg-brand-muted-surface text-brand-muted",
};

function OrdersLoading() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-brand-line bg-brand-ivory p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-5 h-4 w-48" />
          <Skeleton className="mt-4 h-5 w-36" />
        </div>
      ))}
    </div>
  );
}

export function MyOrdersPageContent() {
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);

  const selectedTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  const ordersQuery = useMyOrders({
    page,
    limit: 10,
    statuses: selectedTab.statuses,
  });

  const orders = ordersQuery.data?.items ?? [];
  const pagination = ordersQuery.data?.pagination;

  return (
    <main className="min-h-[65vh] bg-brand-cream px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="mb-8">
          <p className="mb-2 text-xs tracking-[0.2em] text-brand-rose-gold">
            YOUR GEMMA ORDERS
          </p>
          <h1 className="text-2xl font-semibold text-brand-brown sm:text-3xl">
            سفارش‌های من
          </h1>
          <p className="mt-2 text-sm leading-7 text-brand-muted">
            وضعیت و جزئیات خریدهای خود را در این بخش دنبال کنید.
          </p>
        </div>

        <div
          className="mb-6 flex gap-2 overflow-x-auto border-b border-brand-line pb-3"
          role="tablist"
          aria-label="فیلتر سفارش‌ها"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-4 py-2.5 text-xs transition-colors sm:text-sm ${
                activeTab === tab.id
                  ? "bg-brand-olive text-brand-ivory"
                  : "bg-brand-ivory text-brand-muted hover:text-brand-brown"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {ordersQuery.isPending ? (
          <OrdersLoading />
        ) : ordersQuery.isError ? (
          <section
            role="alert"
            className="rounded-2xl border border-brand-line bg-brand-ivory px-6 py-12 text-center"
          >
            <h2 className="font-semibold text-brand-brown">
              دریافت سفارش‌ها با مشکل مواجه شد
            </h2>
            <p className="mt-3 text-sm leading-7 text-brand-muted">
              {ordersQuery.error.message ||
                "در دریافت اطلاعات سفارش‌ها مشکلی پیش آمد."}
            </p>
            <button
              type="button"
              onClick={() => ordersQuery.refetch()}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-brand-olive px-6 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
            >
              <RefreshCw size={15} />
              تلاش دوباره
            </button>
          </section>
        ) : orders.length === 0 ? (
          <section className="rounded-2xl border border-brand-line bg-brand-ivory px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-muted-surface text-brand-olive">
              <Package size={28} />
            </div>
            <h2 className="mt-6 text-lg font-semibold text-brand-brown">
              {activeTab === "all"
                ? "هنوز سفارشی ثبت نکرده‌اید"
                : "سفارشی در این دسته وجود ندارد"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-brand-muted">
              سفارش‌های شما پس از ثبت خرید در این بخش نمایش داده می‌شوند.
            </p>
            {activeTab === "all" ? (
              <Link
                href="/products"
                className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-brand-olive px-8 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
              >
                مشاهده محصولات
              </Link>
            ) : null}
          </section>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between text-xs text-brand-muted">
              <span>
                {tomanFormatter.format(pagination?.totalItems ?? orders.length)} سفارش
              </span>
              <span>
                صفحه {tomanFormatter.format(page)} از{" "}
                {tomanFormatter.format(pagination?.totalPages ?? 1)}
              </span>
            </div>

            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-brand-line bg-brand-ivory p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-line pb-4">
                    <div>
                      <p className="text-xs text-brand-muted">
                        شماره سفارش
                      </p>
                      <p className="mt-1 text-sm font-semibold text-brand-brown">
                        {order.orderNumber}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                        statusStyles[order.status]
                      }`}
                    >
                      {statusLabels[order.status]}
                    </span>
                  </div>

                  <div className="grid gap-4 py-4 text-sm sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-brand-muted">تاریخ ثبت</p>
                      <p className="mt-2 text-brand-brown">
                        {dateFormatter.format(new Date(order.createdAt))}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-brand-muted">تعداد کالا</p>
                      <p className="mt-2 text-brand-brown">
                        {tomanFormatter.format(
                          order.items.reduce(
                            (total, item) => total + item.quantity,
                            0,
                          ),
                        )}{" "}
                        عدد
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-brand-muted">مبلغ سفارش</p>
                      <p className="mt-2 font-semibold text-brand-olive">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-brand-line pt-4">
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="inline-flex items-center gap-2 text-xs font-medium text-brand-olive transition-colors hover:text-brand-rose-gold"
                    >
                      مشاهده جزئیات سفارش
                      <ArrowLeft size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {pagination && pagination.totalPages > 1 ? (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={page <= 1 || ordersQuery.isFetching}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-full border border-brand-line bg-brand-ivory px-5 py-2 text-sm text-brand-brown disabled:opacity-40"
                >
                  قبلی
                </button>

                <span className="text-xs text-brand-muted">
                  {tomanFormatter.format(page)} /{" "}
                  {tomanFormatter.format(pagination.totalPages)}
                </span>

                <button
                  type="button"
                  disabled={
                    page >= pagination.totalPages || ordersQuery.isFetching
                  }
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-full border border-brand-line bg-brand-ivory px-5 py-2 text-sm text-brand-brown disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
