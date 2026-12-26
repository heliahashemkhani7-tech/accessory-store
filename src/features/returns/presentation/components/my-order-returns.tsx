"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import {
  useCreateReturnRequest,
  useMyReturns,
  useSubmitReturnShipment,
} from "../hooks/use-returns";

type OrderReturnItem = {
  id: string;
  productName: string;
  variantName: string | null;
  sku: string;
  quantity: number;
  unitPrice: number;
};

type Props = {
  orderId: string;
  orderStatus: string;
  shipmentStatus: string | null;
  items: OrderReturnItem[];
};

const statusLabels: Record<string, string> = {
  REQUESTED: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  IN_TRANSIT: "در مسیر بازگشت",
  RECEIVED: "دریافت شده",
  INSPECTING: "در حال بررسی کالا",
  ACCEPTED: "مرجوعی پذیرفته شده",
  PARTIALLY_ACCEPTED: "بخشی از مرجوعی پذیرفته شده",
  REFUND_PENDING: "در انتظار بازپرداخت",
  REFUNDED: "مبلغ بازپرداخت شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
};

const reasonOptions = [
  "کالا با توضیحات مطابقت ندارد",
  "کالای اشتباه ارسال شده است",
  "کالا آسیب‌دیده است",
  "کیفیت کالا رضایت‌بخش نیست",
  "سایر موارد",
];

const toman = new Intl.NumberFormat("fa-IR");

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function MyOrderReturns({
  orderId,
  orderStatus,
  shipmentStatus,
  items,
}: Props) {
  const returnsQuery = useMyReturns();
  const createMutation = useCreateReturnRequest();
  const shipmentMutation = useSubmitReturnShipment();

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState(reasonOptions[0]);
  const [description, setDescription] = useState("");
  const [trackingRequestId, setTrackingRequestId] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState("");

  const requests = useMemo(
    () =>
      (returnsQuery.data ?? []).filter(
        (request) => request.orderId === orderId,
      ),
    [returnsQuery.data, orderId],
  );

  const eligibleForReturn =
    orderStatus === "DELIVERED" && shipmentStatus === "DELIVERED";

  const selectedItems = items
    .map((item) => ({
      orderItemId: item.id,
      quantity: quantities[item.id] ?? 0,
    }))
    .filter((item) => item.quantity > 0);

  async function handleCreateRequest() {
    if (selectedItems.length === 0) {
      toast.error("حداقل یک کالا را برای مرجوعی انتخاب کنید.");
      return;
    }

    try {
      await createMutation.mutateAsync({
        orderId,
        reason,
        description: description.trim() || null,
        items: selectedItems,
      });

      toast.success("درخواست مرجوعی ثبت شد.");
      setQuantities({});
      setDescription("");
      setReason(reasonOptions[0]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ثبت درخواست مرجوعی انجام نشد.",
      );
    }
  }

  async function handleSubmitTracking(returnRequestId: string) {
    if (trackingCode.trim().length < 3) {
      toast.error("کد رهگیری معتبر وارد کنید.");
      return;
    }

    try {
      await shipmentMutation.mutateAsync({
        returnRequestId,
        returnTrackingCode: trackingCode.trim(),
      });

      toast.success("کد رهگیری ثبت شد.");
      setTrackingRequestId(null);
      setTrackingCode("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ثبت کد رهگیری انجام نشد.",
      );
    }
  }

  return (
    <section
      dir="rtl"
      className="space-y-5 rounded-2xl border border-[#EEE4E1] bg-[#FFFEFD] p-5 shadow-sm shadow-[#5B4540]/[0.03] sm:p-6"
    >
      <div>
        <h2 className="font-heading text-lg text-[#393130]">
          مرجوعی کالا
        </h2>
        <p className="mt-2 text-sm leading-7 text-[#8A7B78]">
          درخواست مرجوعی تا ۷ روز پس از تحویل سفارش قابل ثبت است.
          بررسی نهایی شرایط مرجوعی توسط سرور انجام می‌شود.
        </p>
      </div>

      {returnsQuery.isLoading ? (
        <p className="text-sm text-[#8A7B78]">
          در حال دریافت سوابق مرجوعی...
        </p>
      ) : returnsQuery.isError ? (
        <div className="space-y-2">
          <p className="text-sm text-[#B45F67]">
            دریافت سوابق مرجوعی با مشکل مواجه شد.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void returnsQuery.refetch()}
          >
            تلاش مجدد
          </Button>
        </div>
      ) : requests.length === 0 ? (
        <p className="rounded-lg bg-[#FAF4F2] p-3 text-sm text-[#8A7B78]">
          برای این سفارش هنوز درخواست مرجوعی ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#393130]">
            سوابق درخواست‌ها
          </h3>

          {requests.map((request) => (
            <article
              key={request.id}
              className="space-y-3 rounded-xl border border-[#EEE4E1] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#8A7B78]">
                  {formatDate(request.createdAt)}
                </span>
                <span className="rounded-full bg-[#FAF4F2] px-3 py-1 text-xs font-medium text-[#8A6A68]">
                  {statusLabels[request.status] ?? request.status}
                </span>
              </div>

              <p className="text-sm text-[#393130]">
                دلیل: {request.reason}
              </p>

              {request.description && (
                <p className="text-sm leading-6 text-[#8A7B78]">
                  توضیحات: {request.description}
                </p>
              )}

              <div className="space-y-2 border-t border-[#EEE4E1] pt-3">
                {request.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap justify-between gap-2 text-sm"
                  >
                    <span className="text-[#393130]">
                      {item.productName}
                    </span>
                    <span className="text-[#8A7B78]">
                      تعداد درخواستی: {toman.format(item.requestedQuantity)}
                    </span>
                  </div>
                ))}
              </div>

              {request.returnTrackingCode && (
                <div className="rounded-lg bg-[#FAF4F2] p-3 text-sm">
                  <p className="text-xs text-[#8A7B78]">
                    کد رهگیری مرجوعی
                  </p>
                  <p dir="ltr" className="mt-1 font-medium text-[#393130]">
                    {request.returnTrackingCode}
                  </p>
                  {request.returnShippingProvider && (
                    <p className="mt-1 text-xs text-[#8A7B78]">
                      شرکت حمل‌ونقل: {request.returnShippingProvider}
                    </p>
                  )}
                </div>
              )}

              {request.status === "APPROVED" && (
                <div className="space-y-2 border-t border-[#EEE4E1] pt-3">
                  {trackingRequestId === request.id ? (
                    <>
                      <label className="block text-sm text-[#393130]">
                        کد رهگیری مرسوله بازگشتی
                      </label>
                      <input
                        dir="ltr"
                        value={trackingCode}
                        onChange={(event) => setTrackingCode(event.target.value)}
                        placeholder="Return tracking code"
                        maxLength={200}
                        className="h-10 w-full rounded-lg border border-[#E8D8D4] bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#A66F72]/30"
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={shipmentMutation.isPending}
                          onClick={() => void handleSubmitTracking(request.id)}
                          className="bg-[#A66F72] text-white hover:bg-[#925D61]"
                        >
                          {shipmentMutation.isPending
                            ? "در حال ثبت..."
                            : "ثبت کد رهگیری"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setTrackingRequestId(null);
                            setTrackingCode("");
                          }}
                        >
                          انصراف
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setTrackingRequestId(request.id)}
                    >
                      ثبت کد رهگیری مرجوعی
                    </Button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {eligibleForReturn ? (
        <div className="space-y-4 border-t border-[#EEE4E1] pt-5">
          <h3 className="font-semibold text-[#393130]">
            ثبت درخواست جدید
          </h3>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EEE4E1] p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#393130]">
                    {item.productName}
                  </p>
                  {item.variantName && (
                    <p className="mt-1 text-xs text-[#8A7B78]">
                      {item.variantName}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-[#8A7B78]">
                    تعداد خریداری‌شده: {toman.format(item.quantity)}
                  </p>
                </div>

                <div className="w-24">
                  <label
                    htmlFor={`return-quantity-${item.id}`}
                    className="mb-1 block text-xs text-[#8A7B78]"
                  >
                    تعداد مرجوعی
                  </label>
                  <input
                    id={`return-quantity-${item.id}`}
                    type="number"
                    min={0}
                    max={item.quantity}
                    step={1}
                    value={quantities[item.id] ?? 0}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setQuantities((current) => ({
                        ...current,
                        [item.id]: Number.isFinite(value)
                          ? Math.min(item.quantity, Math.max(0, Math.floor(value)))
                          : 0,
                      }));
                    }}
                    className="h-10 w-full rounded-lg border border-[#E8D8D4] bg-white px-2 text-center text-sm outline-none focus:ring-2 focus:ring-[#A66F72]/30"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="return-reason"
              className="block text-sm font-medium text-[#393130]"
            >
              دلیل مرجوعی
            </label>
            <select
              id="return-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="h-11 w-full rounded-lg border border-[#E8D8D4] bg-white px-3 text-sm"
            >
              {reasonOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="return-description"
              className="block text-sm font-medium text-[#393130]"
            >
              توضیحات تکمیلی (اختیاری)
            </label>
            <textarea
              id="return-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="توضیحات بیشتر درباره دلیل مرجوعی..."
              className="w-full resize-y rounded-lg border border-[#E8D8D4] bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-[#A66F72]/30"
            />
          </div>

          <Button
            type="button"
            disabled={createMutation.isPending || selectedItems.length === 0}
            onClick={() => void handleCreateRequest()}
            className="w-full bg-[#A66F72] text-white hover:bg-[#925D61]"
          >
            {createMutation.isPending
              ? "در حال ثبت درخواست..."
              : "ثبت درخواست مرجوعی"}
          </Button>
        </div>
      ) : (
        <p className="rounded-lg bg-[#FAF4F2] p-3 text-sm leading-6 text-[#8A7B78]">
          ثبت درخواست مرجوعی برای این سفارش در دسترس نیست. سفارش باید تحویل
          شده باشد و مهلت مجاز مرجوعی نیز توسط سرور بررسی می‌شود.
        </p>
      )}
    </section>
  );
}