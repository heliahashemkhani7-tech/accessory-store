"use client";

import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Package,
  Truck,
  CreditCard,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useAdminOrder } from "../hooks/use-admin-order";
import {
  useUpdateAdminOrderStatus,
} from "../hooks/use-admin-orders";
import {
  useAdminShippingMethods,
  useCreateAdminShipment,
  useUpdateAdminShipment,
} from "../hooks/use-admin-shipping";

import type { OrderStatus } from "../../domain/entities/order.entity";
import type { ShipmentStatus } from "@/features/shipping/domain/entities/shipping.entity";

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(value: number) {
  return `${tomanFormatter.format(value)} تومان`;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال آماده‌سازی",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  REFUNDED: "بازپرداخت شده",
};

const shipmentStatusLabels: Record<ShipmentStatus, string> = {
  PENDING: "در انتظار آماده‌سازی",
  PREPARING: "در حال آماده‌سازی",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل داده شده",
  RETURNED: "مرجوع شده",
  CANCELLED: "لغو شده",
};

const paymentStatusLabels: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  SUCCESS: "پرداخت موفق",
  FAILED: "پرداخت ناموفق",
  CANCELLED: "لغو شده",
  REFUNDED: "مسترد شده",
};

const orderNextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PROCESSING",
};

const orderNextStatusLabels: Partial<Record<OrderStatus, string>> = {
  PENDING: "تأیید سفارش",
  CONFIRMED: "شروع آماده‌سازی",
};

const shipmentTransitions: Partial<
  Record<ShipmentStatus, ShipmentStatus[]>
> = {
  PENDING: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURNED"],
};

const sectionClass =
  "rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6";

const sectionTitleClass =
  "mb-5 flex items-center gap-2 font-heading text-lg text-[#393130]";

export function AdminOrderDetails({
  orderId,
}: {
  orderId: string;
}) {
  const [shippingMethodId, setShippingMethodId] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [shipmentNote, setShipmentNote] = useState("");
  const [shipmentDialogOpen, setShipmentDialogOpen] = useState(false);

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminOrder(orderId);

  const methodsQuery = useAdminShippingMethods();
  const statusMutation = useUpdateAdminOrderStatus();
  const createShipmentMutation = useCreateAdminShipment(orderId);
  const updateShipmentMutation = useUpdateAdminShipment(orderId);

  if (isLoading) {
    return (
      <div dir="rtl" className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <section dir="rtl" className={`${sectionClass} text-center`}>
        <h1 className="font-heading text-xl text-[#393130]">
          دریافت جزئیات سفارش ممکن نشد
        </h1>
        <p className="mt-3 text-sm text-[#8A7B78]">
          {error instanceof Error
            ? error.message
            : "سفارش موردنظر پیدا نشد."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => refetch()}
        >
          تلاش دوباره
        </Button>
        <div className="mt-4">
          <Link
            href="/dashboard/orders"
            className="text-sm text-[#A66F72] underline"
          >
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </section>
    );
  }

  const shipment = order.shipment;
  const nextOrderStatus = orderNextStatus[order.status];
  const nextShipmentStatuses = shipment
    ? shipmentTransitions[shipment.status] ?? []
    : [];

  const canCreateShipment =
    order.status === "PROCESSING" && !shipment;

  function handleCreateShipment(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    createShipmentMutation.mutate(
      {
        shippingMethodId: shippingMethodId || null,
        trackingCode: trackingCode.trim() || null,
        note: shipmentNote.trim() || null,
      },
      {
        onSuccess: () => {
          setTrackingCode("");
          setShipmentNote("");
          setShipmentDialogOpen(false);
          toast.success("مرسوله با موفقیت ایجاد شد.");
        },
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "ایجاد مرسوله با مشکل مواجه شد.",
          );
        },
      },
    );
  }

  function handleShipmentStatusChange(status: ShipmentStatus) {
    updateShipmentMutation.mutate(
      {
        status,
        trackingCode: trackingCode.trim() || undefined,
        note: shipmentNote.trim() || undefined,
      },
      {
        onSuccess: () => toast.success("وضعیت مرسوله با موفقیت به‌روزرسانی شد."),
        onError: (error) =>
          toast.error(
            error instanceof Error ? error.message : "به‌روزرسانی وضعیت مرسوله با مشکل مواجه شد.",
          ),
      },
    );
  }

  function handleTrackingCodeUpdate() {
    if (!shipment || !trackingCode.trim()) return;

    updateShipmentMutation.mutate(
      {
        status: shipment.status,
        trackingCode: trackingCode.trim(),
      },
      {
        onSuccess: () => {
          toast.success("کد رهگیری با موفقیت ثبت شد.");
          setTrackingCode("");
        },
        onError: (error) =>
          toast.error(
            error instanceof Error ? error.message : "ثبت کد رهگیری با مشکل مواجه شد.",
          ),
      },
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <Link
          href="/dashboard/orders"
          className="mb-3 inline-flex items-center gap-2 text-sm text-[#8A7B78] transition hover:text-[#A66F72]"
        >
          <ArrowRight className="size-4" />
          بازگشت به سفارش‌ها
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl text-[#393130]">
              جزئیات سفارش
            </h1>
            <p className="mt-1 text-sm text-[#8A7B78]">
              شماره سفارش: {order.orderNumber}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
          >
            به‌روزرسانی اطلاعات
          </Button>
        </div>
      </div>

      {(statusMutation.isError ||
        createShipmentMutation.isError ||
        updateShipmentMutation.isError) && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {statusMutation.error?.message ||
            createShipmentMutation.error?.message ||
            updateShipmentMutation.error?.message ||
            "عملیات با مشکل مواجه شد."}
        </div>
      )}

      <section className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[#8A7B78]">وضعیت فعلی سفارش</p>
            <h2 className="mt-2 text-lg font-semibold text-[#393130]">
              {orderStatusLabels[order.status]}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {nextOrderStatus && (
              <Button
                type="button"
                disabled={statusMutation.isPending}
                onClick={() =>
                  statusMutation.mutate(
                    {
                      orderId,
                      status: nextOrderStatus as
                        | "CONFIRMED"
                        | "PROCESSING",
                    },
                    {
                      onSuccess: () => {
                        toast.success("وضعیت سفارش با موفقیت به‌روزرسانی شد.");
                        refetch();
                      },
                      onError: (error) =>
                        toast.error(
                          error instanceof Error ? error.message : "به‌روزرسانی وضعیت سفارش با مشکل مواجه شد.",
                        ),
                    },
                  )
                }
                className="bg-[#A66F72] text-white hover:bg-[#925D61]"
              >
                {statusMutation.isPending
                  ? "در حال ثبت..."
                  : orderNextStatusLabels[order.status]}
              </Button>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-[#EEE4E1] pt-5 sm:grid-cols-2">
          <div className="flex items-center gap-3 text-sm">
            <CalendarDays className="size-5 text-[#A66F72]" />
            <div>
              <p className="text-[#8A7B78]">تاریخ ثبت</p>
              <p className="mt-1 text-[#393130]">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <Package className="size-5 text-[#A66F72]" />
            <div>
              <p className="text-[#8A7B78]">تعداد اقلام</p>
              <p className="mt-1 text-[#393130]">
                {order.items.reduce(
                  (total, item) => total + item.quantity,
                  0,
                ).toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
          {order.estimatedDeliveryMinDays !== null &&
            order.estimatedDeliveryMaxDays !== null && (
              <div className="flex items-center gap-3 text-sm">
                <Truck className="size-5 text-[#A66F72]" />
                <div>
                  <p className="text-[#8A7B78]">زمان تقریبی تحویل</p>
                  <p className="mt-1 text-[#393130]">
                    {order.estimatedDeliveryMinDays === order.estimatedDeliveryMaxDays
                      ? `${order.estimatedDeliveryMinDays.toLocaleString("fa-IR")} روز`
                      : `${order.estimatedDeliveryMinDays.toLocaleString("fa-IR")} تا ${order.estimatedDeliveryMaxDays.toLocaleString("fa-IR")} روز`}
                  </p>
                </div>
              </div>
            )}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <UserRound className="size-5 text-[#A66F72]" />
          مشخصات مشتری و گیرنده
        </h2>

        <div className="grid gap-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-[#8A7B78]">نام گیرنده</p>
            <p className="mt-1 font-medium text-[#393130]">
              {order.shippingFullName}
            </p>
          </div>
          <div>
            <p className="text-[#8A7B78]">شماره تماس</p>
            <p className="mt-1 font-medium text-[#393130]" dir="ltr">
              {order.shippingPhone}
            </p>
          </div>
          <div>
            <p className="text-[#8A7B78]">استان و شهر</p>
            <p className="mt-1 text-[#393130]">
              {order.shippingProvince}، {order.shippingCity}
            </p>
          </div>
          <div>
            <p className="text-[#8A7B78]">کد پستی</p>
            <p className="mt-1 text-[#393130]">
              {order.shippingPostalCode || "—"}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-[#8A7B78]">نشانی کامل</p>
            <p className="mt-1 leading-7 text-[#393130]">
              {order.shippingAddress}
            </p>
          </div>
        </div>

        {order.note && (
          <div className="mt-5 rounded-xl bg-[#FAF4F2] p-4 text-sm">
            <p className="font-medium text-[#393130]">
              توضیحات مشتری
            </p>
            <p className="mt-2 leading-7 text-[#8A7B78]">
              {order.note}
            </p>
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <Package className="size-5 text-[#A66F72]" />
          محصولات سفارش
        </h2>

        <div className="space-y-4">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE4E1] pb-4 last:border-0 last:pb-0"
            >
              <div>
                <p className="font-medium text-[#393130]">
                  {item.productName}
                </p>
                {item.variantName && (
                  <p className="mt-1 text-xs text-[#8A7B78]">
                    تنوع: {item.variantName}
                  </p>
                )}
                <p className="mt-1 text-xs text-[#8A7B78]">
                  SKU: {item.sku} · تعداد:{" "}
                  {item.quantity.toLocaleString("fa-IR")}
                </p>
              </div>

              <div className="text-left text-sm">
                <p className="text-[#8A7B78]">
                  {formatPrice(item.unitPrice)}
                </p>
                <p className="mt-1 font-semibold text-[#393130]">
                  {formatPrice(item.totalPrice)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <CreditCard className="size-5 text-[#A66F72]" />
          خلاصه مالی و پرداخت‌ها
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-[#8A7B78]">جمع محصولات</span>
            <span className="text-[#393130]">
              {formatPrice(order.subtotal)}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#8A7B78]">تخفیف</span>
            <span className="text-[#393130]">
              {formatPrice(order.discountAmount)}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#8A7B78]">هزینه ارسال</span>
            <span className="text-[#393130]">
              {formatPrice(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-t border-[#EEE4E1] pt-4 font-semibold">
            <span className="text-[#393130]">مبلغ نهایی</span>
            <span className="text-[#A66F72]">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>

        <div className="mt-6 border-t border-[#EEE4E1] pt-5">
          <h3 className="mb-4 font-medium text-[#393130]">
            سوابق پرداخت
          </h3>

          {order.payments.length === 0 ? (
            <p className="text-sm text-[#8A7B78]">
              سابقه پرداختی ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-4">
              {order.payments.map((payment) => (
                <div
                  key={payment.id}
                  className="rounded-xl border border-[#EEE4E1] bg-[#FCFAF9] p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="font-medium text-[#393130]">
                        {formatPrice(payment.amount)}
                      </p>
                      <p className="mt-1 text-xs text-[#8A7B78]">
                        {formatDate(payment.createdAt)}
                      </p>
                    </div>
                    <span className="h-fit rounded-full bg-[#FAF4F2] px-3 py-1 text-xs text-[#393130]">
                      {paymentStatusLabels[payment.status] ??
                        payment.status}
                    </span>
                  </div>

                  {payment.referenceId && (
                    <p className="mt-3 text-xs text-[#8A7B78]">
                      شماره مرجع: {payment.referenceId}
                    </p>
                  )}

                  {payment.trackingCode && (
                    <p className="mt-1 text-xs text-[#8A7B78]">
                      کد پیگیری پرداخت: {payment.trackingCode}
                    </p>
                  )}

                  {payment.paidAt && (
                    <p className="mt-1 text-xs text-[#8A7B78]">
                      تاریخ پرداخت: {formatDate(payment.paidAt)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>
          <Truck className="size-5 text-[#A66F72]" />
          مدیریت مرسوله
        </h2>

        {!shipment && (
          <>
            {canCreateShipment ? (
              <>
                <p className="text-sm text-[#8A7B78]">
                  برای این سفارش هنوز مرسوله‌ای ثبت نشده است.
                </p>
                <Button
                  type="button"
                  onClick={() => setShipmentDialogOpen(true)}
                  className="bg-[#A66F72] text-white hover:bg-[#925D61]"
                >
                  ایجاد مرسوله
                </Button>
                <Dialog
                  open={shipmentDialogOpen}
                  onOpenChange={(open) => {
                    if (!open && createShipmentMutation.isPending) return;
                    setShipmentDialogOpen(open);
                  }}
                >
                  <DialogContent
                    dir="rtl"
                    className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
                  >
                    <DialogHeader>
                      <DialogTitle>ایجاد مرسوله</DialogTitle>
                      <DialogDescription>
                        روش ارسال و اطلاعات مرسوله را وارد کنید.
                      </DialogDescription>
                    </DialogHeader>
                    <form
                      onSubmit={handleCreateShipment}
                      className="space-y-4"
                    >

                <div className="space-y-2">
                  <label
                    htmlFor="shipping-method"
                    className="text-sm font-medium text-[#393130]"
                  >
                    روش ارسال
                  </label>
                  <select
                    id="shipping-method"
                    value={shippingMethodId}
                    onChange={(event) =>
                      setShippingMethodId(event.target.value)
                    }
                    className="h-11 w-full rounded-lg border border-[#EEE4E1] bg-white px-3 text-sm"
                  >
                    <option value="">انتخاب روش ارسال</option>
                    {(methodsQuery.data ?? [])
                      .filter((method) => method.isActive)
                      .map((method) => (
                        <option key={method.id} value={method.id}>
                          {method.name} — {formatPrice(method.baseCost)}
                        </option>
                      ))}
                  </select>
                  {methodsQuery.isError && (
                    <p className="text-xs text-red-600">
                      دریافت روش‌های ارسال با مشکل مواجه شد.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="initial-tracking-code"
                    className="text-sm font-medium text-[#393130]"
                  >
                    کد رهگیری (اختیاری)
                  </label>
                  <input
                    id="initial-tracking-code"
                    value={trackingCode}
                    onChange={(event) =>
                      setTrackingCode(event.target.value)
                    }
                    maxLength={100}
                    className="h-11 w-full rounded-lg border border-[#EEE4E1] px-3 text-sm"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="initial-shipment-note"
                    className="text-sm font-medium text-[#393130]"
                  >
                    توضیحات مرسوله
                  </label>
                  <textarea
                    id="initial-shipment-note"
                    value={shipmentNote}
                    onChange={(event) =>
                      setShipmentNote(event.target.value)
                    }
                    maxLength={2000}
                    rows={3}
                    className="w-full rounded-lg border border-[#EEE4E1] p-3 text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={createShipmentMutation.isPending}
                  className="bg-[#A66F72] text-white hover:bg-[#925D61]"
                >
                  {createShipmentMutation.isPending
                    ? "در حال ایجاد..."
                    : "ایجاد مرسوله"}
                </Button>
                    </form>
    </DialogContent>
  </Dialog>
</>
            ) : (
              <p className="text-sm text-[#8A7B78]">
                ایجاد مرسوله پس از انتقال سفارش به وضعیت «در حال آماده‌سازی» امکان‌پذیر است.
              </p>
            )}
          </>
        )}

        {shipment && (
          <div className="space-y-5">
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[#8A7B78]">وضعیت مرسوله</p>
                <p className="mt-1 font-medium text-[#393130]">
                  {shipmentStatusLabels[shipment.status]}
                </p>
              </div>
              <div>
                <p className="text-[#8A7B78]">روش ارسال</p>
                <p className="mt-1 text-[#393130]">
                  {shipment.shippingMethod?.name ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-[#8A7B78]">کد رهگیری</p>
                <p className="mt-1 text-[#393130]" dir="ltr">
                  {shipment.trackingCode || "ثبت نشده"}
                </p>
              </div>
              <div>
                <p className="text-[#8A7B78]">تاریخ ارسال</p>
                <p className="mt-1 text-[#393130]">
                  {formatDate(shipment.shippedAt)}
                </p>
              </div>
              <div>
                <p className="text-[#8A7B78]">تاریخ تحویل</p>
                <p className="mt-1 text-[#393130]">
                  {formatDate(shipment.deliveredAt)}
                </p>
              </div>
            </div>

            {shipment.note && (
              <div className="rounded-xl bg-[#FAF4F2] p-4 text-sm text-[#8A7B78]">
                {shipment.note}
              </div>
            )}

            {nextShipmentStatuses.length > 0 && (
              <div className="space-y-4 border-t border-[#EEE4E1] pt-5">
                <h3 className="font-medium text-[#393130]">
                  به‌روزرسانی وضعیت مرسوله
                </h3>

                <div className="space-y-2">
                  <label
                    htmlFor="shipment-tracking-code"
                    className="text-sm text-[#8A7B78]"
                  >
                    کد رهگیری
                  </label>
                  <input
                    id="shipment-tracking-code"
                    value={trackingCode || shipment.trackingCode || ""}
                    onChange={(event) =>
                      setTrackingCode(event.target.value)
                    }
                    maxLength={100}
                    placeholder="کد رهگیری مرسوله"
                    dir="ltr"
                    className="h-11 w-full rounded-lg border border-[#EEE4E1] px-3 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="shipment-update-note"
                    className="text-sm text-[#8A7B78]"
                  >
                    توضیحات
                  </label>
                  <textarea
                    id="shipment-update-note"
                    value={shipmentNote}
                    onChange={(event) =>
                      setShipmentNote(event.target.value)
                    }
                    maxLength={2000}
                    rows={3}
                    className="w-full rounded-lg border border-[#EEE4E1] p-3 text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      updateShipmentMutation.isPending ||
                      !trackingCode.trim() ||
                      trackingCode.trim() === (shipment.trackingCode || "")
                    }
                    onClick={handleTrackingCodeUpdate}
                  >
                    {updateShipmentMutation.isPending
                      ? "در حال ثبت..."
                      : "ثبت کد رهگیری"}
                  </Button>

                  {nextShipmentStatuses.map((status) => (
                    <Button
                      key={status}
                      type="button"
                      variant={status === "CANCELLED" || status === "RETURNED" ? "outline" : "default"}
                      disabled={
                        updateShipmentMutation.isPending ||
                        (status === "SHIPPED" &&
                          !trackingCode.trim() &&
                          !shipment.trackingCode)
                      }
                      onClick={() => handleShipmentStatusChange(status)}
                      className={
                        status === "CANCELLED" || status === "RETURNED"
                          ? ""
                          : "bg-[#A66F72] text-white hover:bg-[#925D61]"
                      }
                    >
                      {updateShipmentMutation.isPending
                        ? "در حال ثبت..."
                        : shipmentStatusLabels[status]}
                    </Button>
                  ))}
                </div>

                {shipment.status === "PREPARING" &&
                  !trackingCode.trim() &&
                  !shipment.trackingCode && (
                    <p className="text-xs text-[#B45F67]">
                      برای ثبت ارسال، وارد کردن کد رهگیری الزامی است.
                    </p>
                  )}
              </div>
            )}
          </div>
        )}
      </section>

      <section className="flex items-start gap-3 rounded-xl border border-[#EEE4E1] bg-[#FCFAF9] p-4 text-sm text-[#8A7B78]">
        <MapPin className="mt-0.5 size-5 shrink-0 text-[#A66F72]" />
        <p className="leading-7">
          تغییر وضعیت سفارش و مرسوله مطابق قوانین گردش وضعیت ثبت می‌شود.
          وضعیت ارسال و تحویل مرسوله به‌صورت خودکار در سفارش نیز منعکس می‌شود.
        </p>
      </section>
    </div>
  );
}

