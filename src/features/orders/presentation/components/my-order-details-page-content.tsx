"use client";

import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Copy,
  Clock3,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useOrderDetails, orderDetailsQueryKey } from "../hooks/use-order-details";
import { myOrdersQueryKey } from "../hooks/use-my-orders";
import { MyOrderReturns } from "@/features/returns/presentation/components/my-order-returns";

import type { OrderStatus } from "../../domain/entities/order.entity";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

const tomanFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${tomanFormatter.format(price)} تومان`;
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
  DELIVERED: "تحویل داده شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مبلغ مسترد شده",
};

const shipmentStatusLabels: Record<string, string> = {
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

const canCancelOrder = (status: OrderStatus) =>
  ["PENDING", "CONFIRMED", "PROCESSING"].includes(status);

export function MyOrderDetailsPageContent({
  orderId,
}: {
  orderId: string;
}) {
  const queryClient = useQueryClient();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [trackingCodeCopyStatus, setTrackingCodeCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopyTrackingCode(trackingCode: string) {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setTrackingCodeCopyStatus("copied");
    } catch {
      setTrackingCodeCopyStatus("error");
    }
  }

  const { data: order, isLoading, isError, error, refetch } =
    useOrderDetails(orderId);

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
      });

      const result =
        (await response.json()) as ApiResponse<unknown>;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "لغو سفارش با مشکل مواجه شد.",
        );
      }

      return result.data;
    },
    onSuccess: async () => {
      toast.success("سفارش با موفقیت لغو شد.");
      setCancelDialogOpen(false);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: orderDetailsQueryKey(orderId),
        }),
        queryClient.invalidateQueries({
          queryKey: myOrdersQueryKey,
        }),
      ]);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "لغو سفارش با مشکل مواجه شد.",
      );
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-5" dir="rtl">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-36 animate-pulse rounded-2xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        <div className="h-48 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <section
        dir="rtl"
        className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-8 text-center"
      >
        <XCircle className="mx-auto mb-3 size-9 text-red-500" />
        <h2 className="font-heading text-lg text-[#393130]">
          دریافت جزئیات سفارش ممکن نشد
        </h2>
        <p className="mt-2 text-sm text-[#8A7B78]">
          {error instanceof Error
            ? error.message
            : "سفارش موردنظر پیدا نشد یا امکان نمایش آن وجود ندارد."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => refetch()}
        >
          تلاش دوباره
        </Button>
        <div className="mt-3">
          <Link
            href="/account/orders"
            className="text-sm text-[#A66F72] underline underline-offset-4"
          >
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </section>
    );
  }

  const shipment = order.shipment;
  const canCancel =
    canCancelOrder(order.status) &&
    !["SHIPPED", "DELIVERED", "RETURNED"].includes(
      shipment?.status ?? "",
    );

  const exceptionalStatus =
    order.status === "CANCELLED" || shipment?.status === "CANCELLED"
      ? "CANCELLED"
      : shipment?.status === "RETURNED"
        ? "RETURNED"
        : order.status === "REFUNDED"
          ? "REFUNDED"
          : null;

  const progressSteps = [
    { status: "PENDING", label: "ثبت سفارش" },
    { status: "CONFIRMED", label: "تأیید سفارش" },
    { status: "PROCESSING", label: "آماده‌سازی" },
    { status: "SHIPPED", label: "ارسال" },
    { status: "DELIVERED", label: "تحویل" },
  ];

  const progressStatus = shipment?.status === "PREPARING"
    ? "PROCESSING"
    : shipment?.status === "SHIPPED" || shipment?.status === "DELIVERED"
      ? shipment.status
      : order.status;

  const currentStepIndex = progressSteps.findIndex(
    (step) => step.status === progressStatus,
  );

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/account/orders"
            className="mb-3 inline-flex items-center gap-2 text-sm text-[#8A7B78] transition hover:text-[#A66F72]"
          >
            <ArrowRight className="size-4" />
            بازگشت به سفارش‌ها
          </Link>
          <h1 className="font-heading text-2xl text-[#393130]">
            جزئیات سفارش
          </h1>
          <p className="mt-1 text-sm text-[#8A7B78]">
            کد سفارش: {order.orderNumber}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#EEE4E1] bg-[#FAF4F2] px-4 py-2 text-sm text-[#393130]">
            {orderStatusLabels[order.status]}
          </span>

          {canCancel && (
            <Button
              type="button"
              variant="outline"
              className="border-[#E8C9C8] text-[#B45F67] hover:bg-[#FBF1F0] hover:text-[#A34F58]"
              onClick={() => setCancelDialogOpen(true)}
            >
              لغو سفارش
            </Button>
          )}
        </div>
      </div>

      {exceptionalStatus ? (
        <section className="rounded-2xl border border-[#E8D8D4] bg-[#FAF4F2] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#A66F72]/10 text-[#A66F72]">
              <XCircle className="size-5" />
            </div>
            <div>
              <h2 className="font-heading text-base font-semibold text-[#393130]">
                {exceptionalStatus === "CANCELLED"
                  ? "این سفارش لغو شده است"
                  : exceptionalStatus === "RETURNED"
                    ? "این مرسوله مرجوع شده است"
                    : "مبلغ سفارش مسترد شده است"}
              </h2>
              <p className="mt-2 text-sm leading-7 text-[#8A7B78]">
                {exceptionalStatus === "CANCELLED"
                  ? "این سفارش در مسیر عادی پردازش و ارسال قرار ندارد."
                  : exceptionalStatus === "RETURNED"
                    ? "فرآیند ارسال این سفارش با وضعیت مرجوعی پایان یافته است."
                    : "وضعیت سفارش به استرداد مبلغ تغییر کرده است. جزئیات تراکنش را در سوابق پرداخت ببینید."}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
          <h2 className="mb-6 font-heading text-lg text-[#393130]">
            مراحل سفارش
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {progressSteps.map((step, index) => {
              const isCompleted = currentStepIndex > index;
              const isCurrent = currentStepIndex === index;
              const isReached = isCompleted || isCurrent;

              return (
                <div key={step.status} className="flex items-center gap-3 sm:flex-col sm:gap-2">
                  <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full border ${
                      isReached
                        ? "border-[#A66F72] bg-[#A66F72] text-white"
                        : "border-[#E8D8D4] bg-[#FAF4F2] text-[#B9A6A1]"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="size-5" />
                    ) : (
                      <span className="text-sm font-medium">
                        {index + 1}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-sm sm:text-center ${
                      isCurrent
                        ? "font-semibold text-[#A66F72]"
                        : isCompleted
                          ? "text-[#393130]"
                          : "text-[#A99B97]"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-1 size-5 text-[#A66F72]" />
            <div>
              <p className="text-xs text-[#8A7B78]">زمان ثبت سفارش</p>
              <p className="mt-1 text-sm text-[#393130]">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Package className="mt-1 size-5 text-[#A66F72]" />
            <div>
              <p className="text-xs text-[#8A7B78]">تعداد اقلام</p>
              <p className="mt-1 text-sm text-[#393130]">
                {tomanFormatter.format(
                  order.items.reduce((sum, item) => sum + item.quantity, 0),
                )}{" "}
                عدد
              </p>
            </div>
          </div>
          {order.estimatedDeliveryMinDays !== null &&
            order.estimatedDeliveryMaxDays !== null && (
              <div className="flex items-start gap-3">
                <Truck className="mt-1 size-5 text-[#A66F72]" />
                <div>
                  <p className="text-xs text-[#8A7B78]">زمان تقریبی تحویل</p>
                  <p className="mt-1 text-sm text-[#393130]">
                    {order.estimatedDeliveryMinDays === order.estimatedDeliveryMaxDays
                      ? `${order.estimatedDeliveryMinDays.toLocaleString("fa-IR")} روز`
                      : `${order.estimatedDeliveryMinDays.toLocaleString("fa-IR")} تا ${order.estimatedDeliveryMaxDays.toLocaleString("fa-IR")} روز`}
                  </p>
                </div>
              </div>
            )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Package className="size-5 text-[#A66F72]" />
          <h2 className="font-heading text-lg text-[#393130]">
            محصولات سفارش
          </h2>
        </div>

        <div className="divide-y divide-brand-line">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div>
                <p className="font-medium text-[#393130]">
                  {item.productName}
                </p>
                {item.variantName && (
                  <p className="mt-1 text-sm text-[#8A7B78]">
                    تنوع: {item.variantName}
                  </p>
                )}
                <p className="mt-1 text-xs text-[#8A7B78]">
                  کد محصول: {item.sku}
                </p>
                <p className="mt-1 text-sm text-[#8A7B78]">
                  تعداد: {tomanFormatter.format(item.quantity)}
                </p>
              </div>

              <div className="text-left">
                <p className="text-sm text-[#8A7B78]">
                  {formatPrice(item.unitPrice)} ×{" "}
                  {tomanFormatter.format(item.quantity)}
                </p>
                <p className="mt-1 font-medium text-[#393130]">
                  {formatPrice(item.totalPrice)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
        <h2 className="mb-5 font-heading text-lg text-[#393130]">
          خلاصه پرداخت
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-[#8A7B78]">مبلغ محصولات</span>
            <span className="text-[#393130]">
              {formatPrice(order.subtotal)}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-[#8A7B78]">تخفیف</span>
            <span className="text-[#A66F72]">
              {formatPrice(order.discountAmount)}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-[#8A7B78]">هزینه ارسال</span>
            <span className="text-[#393130]">
              {formatPrice(order.shippingCost)}
            </span>
          </div>

          <div className="border-t border-[#EEE4E1] pt-4">
            <div className="flex justify-between gap-3 font-semibold">
              <span className="text-[#393130]">مبلغ نهایی</span>
              <span className="text-[#A66F72]">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <MapPin className="size-5 text-[#A66F72]" />
          <h2 className="font-heading text-lg text-[#393130]">
            نشانی گیرنده
          </h2>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-medium text-[#393130]">
            {order.shippingFullName}
          </p>
          <p className="text-[#8A7B78]">{order.shippingPhone}</p>
          <p className="leading-7 text-[#393130]">
            {order.shippingProvince}، {order.shippingCity}،{" "}
            {order.shippingAddress}
          </p>
          {order.shippingPostalCode && (
            <p className="text-[#8A7B78]">
              کد پستی: {order.shippingPostalCode}
            </p>
          )}
          {order.note && (
            <p className="mt-3 rounded-lg bg-[#FAF4F2] p-3 leading-7 text-[#8A7B78]">
              توضیحات سفارش: {order.note}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Truck className="size-5 text-[#A66F72]" />
          <h2 className="font-heading text-lg text-[#393130]">
            اطلاعات ارسال
          </h2>
        </div>

        {!shipment ? (
          <p className="text-sm text-[#8A7B78]">
            اطلاعات مرسوله هنوز ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-[#8A7B78]">وضعیت مرسوله</span>
              <span className="text-[#393130]">
                {shipmentStatusLabels[shipment.status] ?? shipment.status}
              </span>
            </div>

            {shipment.shippingMethod && (
              <div className="flex justify-between gap-3">
                <span className="text-[#8A7B78]">روش ارسال</span>
                <span className="text-[#393130]">
                  {shipment.shippingMethod.name}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-[#8A7B78]">کد رهگیری</span>
              <div className="flex items-center gap-2">
                <span className="font-medium text-[#393130]">
                  {shipment.trackingCode ?? "هنوز ثبت نشده"}
                </span>
                {shipment.trackingCode && (
                  <button
                    type="button"
                    onClick={() => void handleCopyTrackingCode(shipment.trackingCode ?? "")}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#9A6B5A] transition hover:bg-[#F7F1EE]"
                  >
                    {trackingCodeCopyStatus === "copied" ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    {trackingCodeCopyStatus === "copied"
                      ? "کپی شد"
                      : trackingCodeCopyStatus === "error"
                        ? "کپی ناموفق"
                        : "کپی"}
                  </button>
                )}
              </div>
            </div>

            {shipment.shippedAt && (
              <div className="flex justify-between gap-3">
                <span className="text-[#8A7B78]">تاریخ ارسال</span>
                <span className="text-[#393130]">
                  {formatDate(shipment.shippedAt)}
                </span>
              </div>
            )}

            {shipment.deliveredAt && (
              <div className="flex justify-between gap-3">
                <span className="text-[#8A7B78]">تاریخ تحویل</span>
                <span className="text-[#393130]">
                  {formatDate(shipment.deliveredAt)}
                </span>
              </div>
            )}

            {shipment.note && (
              <p className="rounded-lg bg-[#FAF4F2] p-3 text-[#8A7B78]">
                {shipment.note}
              </p>
            )}
          </div>
        )}
      </section>

      <MyOrderReturns
        orderId={order.id}
        orderStatus={order.status}
        shipmentStatus={shipment?.status ?? null}
        items={order.items.map((item) => ({
          id: item.id,
          productName: item.productName,
          variantName: item.variantName,
          sku: item.sku,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))}
      />
      <section className="rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Clock3 className="size-5 text-[#A66F72]" />
          <h2 className="font-heading text-lg text-[#393130]">
            سوابق پرداخت
          </h2>
        </div>

        {order.payments.length === 0 ? (
          <p className="text-sm text-[#8A7B78]">
            اطلاعات پرداختی برای این سفارش ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-5">
            {order.payments.map((payment) => (
              <div
                key={payment.id}
                className="rounded-xl border border-[#EEE4E1] bg-[#FCFAF9] p-4"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="font-medium text-[#393130]">
                      {formatPrice(payment.amount)}
                    </p>
                    <p className="mt-1 text-xs text-[#8A7B78]">
                      {formatDate(payment.createdAt)}
                    </p>
                  </div>
                  <span className="h-fit rounded-full bg-[#FAF4F2] px-3 py-1 text-xs text-[#393130]">
                    {paymentStatusLabels[payment.status] ?? payment.status}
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

                {payment.transactions.length > 0 && (
                  <div className="mt-4 border-t border-[#EEE4E1] pt-3">
                    <p className="mb-3 text-xs font-medium text-[#393130]">
                      تراکنش‌ها
                    </p>
                    <div className="space-y-3">
                      {payment.transactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex flex-wrap justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="text-[#393130]">
                              {paymentStatusLabels[transaction.status] ??
                                transaction.status}
                            </p>
                            <p className="mt-1 text-[#8A7B78]">
                              {formatDate(transaction.createdAt)}
                            </p>
                            {transaction.errorMessage && (
                              <p className="mt-1 text-[#B45F67]">
                                {transaction.errorMessage}
                              </p>
                            )}
                          </div>
                          <span className="text-[#393130]">
                            {formatPrice(transaction.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <Dialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
      >
        <DialogContent dir="rtl" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>لغو سفارش</DialogTitle>
            <DialogDescription>
              آیا از لغو این سفارش مطمئن هستید؟ این عملیات ممکن است قابل
              بازگشت نباشد.
            </DialogDescription>
          </DialogHeader>

          {cancelMutation.isError && (
            <p className="text-sm text-[#B45F67]">
              {cancelMutation.error instanceof Error
                ? cancelMutation.error.message
                : "لغو سفارش با مشکل مواجه شد."}
            </p>
          )}

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
            >
              انصراف
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              {cancelMutation.isPending
                ? "در حال لغو..."
                : "تأیید لغو سفارش"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
