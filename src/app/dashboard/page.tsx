import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpLeft,
  Boxes,
  CreditCard,
  Package,
  Plus,
  ShoppingBag,
  Users,
} from "lucide-react";

import { dashboardModule } from "@/features/dashboard/dashboard.module";

const numberFormatter = new Intl.NumberFormat("fa-IR");

const currencyFormatter = new Intl.NumberFormat("fa-IR");

const orderStatusLabels: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مرجوع شده",
};

function formatMoney(value: number) {
  return `${currencyFormatter.format(value)} تومان`;
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeZone: "Asia/Tehran",
  }).format(value);
}

export default async function DashboardPage() {
  const overview = await dashboardModule.getOverview.execute();
  const { metrics, recentOrders, lowStock } = overview;

  const today = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    dateStyle: "full",
    timeZone: "Asia/Tehran",
  }).format(new Date());

  const stats = [
    {
      label: "کل سفارش‌ها",
      value: numberFormatter.format(metrics.totalOrders),
      detail: `${numberFormatter.format(metrics.pendingOrders)} سفارش در انتظار`,
      icon: ShoppingBag,
    },
    {
      label: "مشتریان",
      value: numberFormatter.format(metrics.totalCustomers),
      detail: "حساب‌های مشتریان فروشگاه",
      icon: Users,
    },
    {
      label: "پرداخت موفق غیرآزمایشی",
      value: formatMoney(metrics.realSales),
      detail: `${numberFormatter.format(metrics.successfulRealPayments)} پرداخت موفق`,
      icon: CreditCard,
    },
    {
      label: "کالاهای کم‌موجود",
      value: numberFormatter.format(lowStock.total),
      detail: "بر اساس موجودی قابل فروش",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border bg-background px-6 py-8 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -left-16 -top-20 size-64 rounded-full bg-muted/70 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground">
              GEMMA · ADMINISTRATION
            </p>

            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              نمای کلی فروشگاه
            </h1>

            <p className="mt-3 text-sm text-muted-foreground">
              به پنل مدیریت خوش آمدید. اینجا می‌توانید وضعیت فروشگاه را دنبال کنید.
            </p>

            <p className="mt-5 text-xs text-muted-foreground">{today}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/products"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus className="size-4" />
              مدیریت محصولات
            </Link>

            <Link
              href="/dashboard/orders"
              className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors hover:bg-muted"
            >
              سفارش‌ها
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">وضعیت فروشگاه</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              خلاصه اطلاعات ثبت‌شده در سیستم
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border bg-background p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {stat.label}
                  </span>
                  <Icon className="size-5 text-muted-foreground" />
                </div>

                <p className="mt-5 text-2xl font-semibold tracking-tight">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-muted-foreground">
                  {stat.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-dashed bg-muted/20 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">پرداخت‌های آزمایشی موفق</p>
              <p className="mt-1 text-xs text-muted-foreground">
                این مبالغ از فروش غیرآزمایشی جدا هستند و درآمد واقعی محسوب نمی‌شوند.
              </p>
            </div>

            <div className="text-left">
              <p className="text-lg font-semibold">
                {formatMoney(metrics.mockSales)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {numberFormatter.format(metrics.successfulMockPayments)} پرداخت موفق
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">آخرین سفارش‌ها</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                پنج سفارش ثبت‌شده اخیر
              </p>
            </div>

            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              همه سفارش‌ها
              <ArrowLeft className="size-3.5" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border bg-background">
            {recentOrders.length > 0 ? (
              <div className="divide-y">
                {recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/dashboard/orders/${order.id}`}
                    className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-muted/40 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <ShoppingBag className="size-4 text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {order.customerName} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="text-left">
                      <p className="text-sm font-medium">
                        {formatMoney(order.total)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {orderStatusLabels[order.status] ?? order.status}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-5 py-12 text-center">
                <ShoppingBag className="mx-auto size-8 text-muted-foreground/50" />
                <p className="mt-3 text-sm text-muted-foreground">
                  هنوز سفارشی ثبت نشده است.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">هشدار موجودی</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                کالاهایی که موجودی قابل فروش آن‌ها به حد هشدار رسیده است
              </p>
            </div>

            <Link
              href="/dashboard/inventory"
              aria-label="مدیریت موجودی"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowUpLeft className="size-4" />
            </Link>
          </div>

          <div className="rounded-xl border bg-background">
            {lowStock.items.length > 0 ? (
              <div className="divide-y">
                {lowStock.items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex items-center justify-between gap-3 px-4 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Package className="size-4 text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.productName}
                        </p>
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {item.variantName || item.sku}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-left">
                      <p className="text-sm font-semibold">
                        {numberFormatter.format(item.availableQuantity)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        حد هشدار: {numberFormatter.format(item.lowStockThreshold)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-12 text-center">
                <Boxes className="mx-auto size-8 text-muted-foreground/50" />
                <p className="mt-3 text-sm text-muted-foreground">
                  در حال حاضر کالای کم‌موجودی وجود ندارد.
                </p>
              </div>
            )}

            <div className="border-t px-4 py-3">
              <Link
                href="/dashboard/inventory"
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                مشاهده و مدیریت موجودی انبار
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}