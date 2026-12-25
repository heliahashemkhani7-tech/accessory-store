"use client";

import { useMemo, useState } from "react";
import { useSalesReport } from "../hooks/use-sales-report";

const money = new Intl.NumberFormat("fa-IR");
const numbers = new Intl.NumberFormat("fa-IR");

function formatMoney(value: number) {
  return `${money.format(value)} تومان`;
}

function toDateInput(value: Date) {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatDay(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00.000Z`));
}

export function SalesReportManagement() {
  const today = toDateInput(new Date());
  const initialFrom = toDateInput(
    new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
  );

  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(today);

  const reportQuery = useSalesReport(from, to);
  const report = reportQuery.data;

  const maxSales = useMemo(() => {
    if (!report?.daily.length) return 1;

    return Math.max(
      1,
      ...report.daily.map(
        (item) => item.realSales + item.mockSales,
      ),
    );
  }, [report]);

  const summaryCards = report
    ? [
        {
          label: "فروش ناخالص",
          value: formatMoney(report.summary.grossSales),
          detail: "مجموع پرداخت‌های موفق",
        },
        {
          label: "بازپرداخت ثبت‌شده",
          value: formatMoney(report.summary.refunds),
          detail: `${numbers.format(report.summary.refundedPayments)} پرداخت بازپرداخت‌شده`,
        },
        {
          label: "فروش خالص",
          value: formatMoney(report.summary.netSales),
          detail: "پس از کسر بازپرداخت‌ها",
        },
        {
          label: "تعداد سفارش‌ها",
          value: numbers.format(report.summary.ordersCount),
          detail: "سفارش‌های ایجادشده در بازه",
        },
        {
          label: "فروش واقعی",
          value: formatMoney(report.summary.realSales),
          detail: "پرداخت‌های غیرآزمایشی",
        },
        {
          label: "فروش آزمایشی",
          value: formatMoney(report.summary.mockSales),
          detail: "پرداخت‌های MOCK",
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground">
            GEMMA · SALES ANALYTICS
          </p>
          <h1 className="mt-2 text-2xl font-semibold">
            گزارش فروش
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            تحلیل فروش، پرداخت‌ها و بازپرداخت‌های ثبت‌شده
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1.5 text-xs text-muted-foreground">
            از تاریخ
            <input
              type="date"
              value={from}
              max={to}
              onChange={(event) => setFrom(event.target.value)}
              className="h-10 rounded-lg border bg-background px-3 text-sm text-foreground"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-muted-foreground">
            تا تاریخ
            <input
              type="date"
              value={to}
              min={from}
              max={today}
              onChange={(event) => setTo(event.target.value)}
              className="h-10 rounded-lg border bg-background px-3 text-sm text-foreground"
            />
          </label>
        </div>
      </section>

      {reportQuery.isLoading ? (
        <div className="rounded-xl border bg-background px-5 py-16 text-center text-sm text-muted-foreground">
          در حال دریافت گزارش فروش...
        </div>
      ) : reportQuery.isError ? (
        <div className="rounded-xl border border-destructive/30 bg-background px-5 py-12 text-center">
          <p className="text-sm text-destructive">
            {reportQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => reportQuery.refetch()}
            className="mt-4 rounded-lg border px-4 py-2 text-sm hover:bg-muted"
          >
            تلاش مجدد
          </button>
        </div>
      ) : report ? (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {summaryCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border bg-background p-5"
              >
                <p className="text-sm text-muted-foreground">
                  {card.label}
                </p>
                <p className="mt-4 break-words text-xl font-semibold tracking-tight">
                  {card.value}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {card.detail}
                </p>
              </div>
            ))}
          </section>

          <section className="rounded-xl border bg-background p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">روند روزانه فروش</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  تفکیک پرداخت واقعی و آزمایشی
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-primary" />
                  فروش واقعی
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-muted-foreground" />
                  فروش آزمایشی
                </span>
              </div>
            </div>

            {report.daily.length > 0 ? (
              <div className="mt-7 flex h-64 items-end gap-1 overflow-x-auto border-b pb-2">
                {report.daily.map((item) => {
                  const realHeight =
                    (item.realSales / maxSales) * 100;
                  const mockHeight =
                    (item.mockSales / maxSales) * 100;

                  return (
                    <div
                      key={item.date}
                      title={`${formatDay(item.date)} | واقعی: ${formatMoney(item.realSales)} | آزمایشی: ${formatMoney(item.mockSales)} | بازپرداخت: ${formatMoney(item.refunds)}`}
                      className="group flex h-full min-w-5 flex-1 flex-col justify-end"
                    >
                      <div className="flex h-full flex-col justify-end overflow-hidden rounded-t-sm">
                        <div
                          className="w-full bg-muted-foreground"
                          style={{ height: `${mockHeight}%` }}
                        />
                        <div
                          className="w-full bg-primary"
                          style={{ height: `${realHeight}%` }}
                        />
                      </div>
                      <span className="mt-2 text-center text-[10px] text-muted-foreground">
                        {report.daily.length <= 15 ||
                        report.daily.indexOf(item) % 5 === 0
                          ? formatDay(item.date)
                          : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">
                داده‌ای برای نمایش وجود ندارد.
              </p>
            )}

            <p className="mt-4 text-xs text-muted-foreground">
              بازپرداخت‌ها در کارت جداگانه محاسبه شده‌اند و از مبلغ فروش روز خرید کم نمی‌شوند.
            </p>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border bg-background p-5">
              <h2 className="font-semibold">وضعیت سفارش‌ها</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                بر اساس تاریخ ایجاد سفارش
              </p>

              {report.orderStatuses.length ? (
                <div className="mt-5 space-y-4">
                  {report.orderStatuses.map((item) => {
                    const percentage =
                      report.summary.ordersCount > 0
                        ? (item.count /
                            report.summary.ordersCount) *
                          100
                        : 0;

                    return (
                      <div key={item.status}>
                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span>{item.status}</span>
                          <span className="font-medium tabular-nums">
                            {numbers.format(item.count)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  سفارشی در این بازه ثبت نشده است.
                </p>
              )}
            </div>

            <div className="rounded-xl border bg-background p-5">
              <h2 className="font-semibold">جزئیات پرداخت</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                آمار پرداخت بر اساس تاریخ پرداخت موفق
              </p>

              <div className="mt-6 divide-y">
                <div className="flex justify-between gap-3 py-4 text-sm">
                  <span className="text-muted-foreground">
                    پرداخت‌های موفق
                  </span>
                  <span className="font-semibold">
                    {numbers.format(report.summary.successfulPayments)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-4 text-sm">
                  <span className="text-muted-foreground">
                    پرداخت‌های بازپرداخت‌شده
                  </span>
                  <span className="font-semibold">
                    {numbers.format(report.summary.refundedPayments)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-4 text-sm">
                  <span className="text-muted-foreground">
                    فروش واقعی
                  </span>
                  <span className="font-semibold">
                    {formatMoney(report.summary.realSales)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-4 text-sm">
                  <span className="text-muted-foreground">
                    فروش آزمایشی
                  </span>
                  <span className="font-semibold">
                    {formatMoney(report.summary.mockSales)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-4 text-sm">
                  <span className="text-muted-foreground">
                    بازپرداخت ثبت‌شده
                  </span>
                  <span className="font-semibold">
                    {formatMoney(report.summary.refunds)}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                بازپرداخت‌های فعلی در سیستم ثبت می‌شوند، اما تأیید بازگشت وجه از درگاه بانکی محسوب نمی‌شوند.
              </p>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
