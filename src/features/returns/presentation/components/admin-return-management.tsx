"use client";

import { useMemo, useState } from "react";
import {
  useAdminReturns,
  useApproveReturnRequest,
  useRejectReturnRequest,
  useReceiveReturnRequest,
  useStartReturnInspection,
  useInspectReturnRequest,
  useRecordRefundResult,
} from "../hooks/use-admin-returns";
import type { ReturnRequestStatus } from "../../domain/entities/return-request.entity";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ReturnRequest = NonNullable<
  ReturnType<typeof useAdminReturns>["data"]
>[number];

type Action =
  | "approve"
  | "reject"
  | "receive"
  | "start-inspection"
  | "inspect"
  | "refund";

const statusLabels: Record<ReturnRequestStatus, string> = {
  REQUESTED: "درخواست جدید",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  IN_TRANSIT: "در مسیر بازگشت",
  RECEIVED: "دریافت شده",
  INSPECTING: "در حال بازرسی",
  ACCEPTED: "پذیرفته شده",
  PARTIALLY_ACCEPTED: "پذیرش جزئی",
  REFUND_PENDING: "در انتظار بازپرداخت",
  REFUNDED: "بازپرداخت شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
};

const statusStyles: Record<ReturnRequestStatus, string> = {
  REQUESTED: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  IN_TRANSIT: "bg-indigo-100 text-indigo-800",
  RECEIVED: "bg-cyan-100 text-cyan-800",
  INSPECTING: "bg-purple-100 text-purple-800",
  ACCEPTED: "bg-green-100 text-green-800",
  PARTIALLY_ACCEPTED: "bg-teal-100 text-teal-800",
  REFUND_PENDING: "bg-orange-100 text-orange-800",
  REFUNDED: "bg-emerald-100 text-emerald-800",
  COMPLETED: "bg-gray-100 text-gray-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const filters: Array<{ value: ReturnRequestStatus | ""; label: string }> = [
  { value: "", label: "همه درخواست‌ها" },
  { value: "REQUESTED", label: "درخواست جدید" },
  { value: "APPROVED", label: "تأیید شده" },
  { value: "IN_TRANSIT", label: "در مسیر بازگشت" },
  { value: "RECEIVED", label: "دریافت شده" },
  { value: "INSPECTING", label: "در حال بازرسی" },
  { value: "ACCEPTED", label: "پذیرفته شده" },
  { value: "PARTIALLY_ACCEPTED", label: "پذیرش جزئی" },
  { value: "REFUND_PENDING", label: "در انتظار بازپرداخت" },
  { value: "REFUNDED", label: "بازپرداخت شده" },
  { value: "COMPLETED", label: "تکمیل شده" },
  { value: "REJECTED", label: "رد شده" },
  { value: "CANCELLED", label: "لغو شده" },
];

const toman = new Intl.NumberFormat("fa-IR");

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fa-IR");
}

export function AdminReturnManagement() {
  const [status, setStatus] = useState<ReturnRequestStatus | "">("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ReturnRequest | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [shippingProvider, setShippingProvider] = useState("");

  const [refundReference, setRefundReference] = useState("");
  const [refundNote, setRefundNote] = useState("");
  const [refundId, setRefundId] = useState("");
  const [refundStatus, setRefundStatus] = useState<"SUCCEEDED" | "FAILED">("SUCCEEDED");

  const query = useAdminReturns();
  const approve = useApproveReturnRequest();
  const reject = useRejectReturnRequest();
  const receive = useReceiveReturnRequest();
  const startInspection = useStartReturnInspection();
  const inspect = useInspectReturnRequest();
  const recordRefund = useRecordRefundResult();

  const requests = query.data ?? [];

  const visibleRequests = useMemo(() => {
    const term = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesStatus = !status || request.status === status;
      const matchesSearch =
        !term ||
        request.orderNumber.toLowerCase().includes(term) ||
        request.reason.toLowerCase().includes(term) ||
        request.id.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [requests, status, search]);

  const isPending =
    approve.isPending ||
    reject.isPending ||
    receive.isPending ||
    startInspection.isPending ||
    inspect.isPending ||
    recordRefund.isPending;

  function openAction(nextAction: Action) {
    setAction(nextAction);
    setAdminNote("");
    setShippingProvider("");

    setRefundReference("");
    setRefundNote("");
    setRefundId("");
    setRefundStatus("SUCCEEDED");
  }

  function closeDialog() {
    if (isPending) return;
    setAction(null);
  }

  function handleActionSuccess() {
    setAction(null);
    setSelected(null);
  }

  function submitAction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !action) return;

    const id = selected.id;

    if (action === "approve") {
      approve.mutate(
        {
          returnRequestId: id,
          adminNote: adminNote || null,
          returnShippingProvider: shippingProvider || null,
        },
        { onSuccess: handleActionSuccess },
      );
    }

    if (action === "reject") {
      reject.mutate(
        { returnRequestId: id, adminNote },
        { onSuccess: handleActionSuccess },
      );
    }

    if (action === "receive") {
      receive.mutate(
        {
          returnRequestId: id,
          adminNote: adminNote || null,
        },
        { onSuccess: handleActionSuccess },
      );
    }

    if (action === "start-inspection") {
      startInspection.mutate(
        { returnRequestId: id, adminNote: adminNote || null },
        { onSuccess: handleActionSuccess },
      );
    }

    if (action === "inspect") {
      const form = new FormData(event.currentTarget);

      const items = selected.items.map((item) => ({
        returnItemId: item.id,
        acceptedQuantity: Number(form.get(`accepted-${item.id}`) ?? 0),
        condition: String(form.get(`condition-${item.id}`)) as
          | "SELLABLE"
          | "DAMAGED"
          | "WRONG_ITEM"
          | "INCOMPLETE",
        inspectionNote: String(form.get(`note-${item.id}`) ?? "") || null,
      }));

      inspect.mutate(
        { returnRequestId: id, adminNote: adminNote || null, items },
        { onSuccess: handleActionSuccess },
      );
    }

    if (action === "refund") {
      if (!refundId) return;

      recordRefund.mutate(
        {
          returnRequestId: id,
          refundId,
          status: refundStatus,
          providerReference: refundReference || null,
          note: refundNote || null,
        },
        { onSuccess: handleActionSuccess },
      );
    }
  }

  function actionTitle() {
    switch (action) {
      case "approve": return "تأیید درخواست مرجوعی";
      case "reject": return "رد درخواست مرجوعی";
      case "receive": return "ثبت دریافت کالا";
      case "start-inspection": return "شروع بازرسی";
      case "inspect": return "ثبت نتیجه بازرسی";
      case "refund": return "ثبت نتیجه بازپرداخت";
      default: return "";
    }
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت مرجوعی کالا</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            بررسی درخواست‌ها، دریافت کالا، بازرسی و پیگیری بازپرداخت
          </p>
        </div>

        <div className="rounded-lg border bg-background px-4 py-3 text-sm">
          تعداد کل درخواست‌ها:
          <strong className="mr-2">
            {requests.length.toLocaleString("fa-IR")}
          </strong>
        </div>
      </div>

      <section className="grid gap-3 rounded-xl border bg-background p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="return-search" className="text-sm font-medium">
            جست‌وجو
          </label>
          <input
            id="return-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="شماره سفارش، شناسه یا دلیل مرجوعی..."
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="return-status" className="text-sm font-medium">
            وضعیت درخواست
          </label>
          <select
            id="return-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ReturnRequestStatus | "")
            }
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            {filters.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end sm:col-span-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            {query.isFetching ? "در حال دریافت..." : "به‌روزرسانی"}
          </Button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {query.isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت درخواست‌ها...
          </div>
        ) : query.isError ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm text-destructive">
              {query.error instanceof Error
                ? query.error.message
                : "دریافت درخواست‌ها با مشکل مواجه شد."}
            </p>
            <Button variant="outline" onClick={() => query.refetch()}>
              تلاش مجدد
            </Button>
          </div>
        ) : visibleRequests.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            درخواستی با این مشخصات پیدا نشد.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-right text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">شماره سفارش</th>
                  <th className="px-4 py-3 font-medium">دلیل مرجوعی</th>
                  <th className="px-4 py-3 font-medium">تعداد اقلام</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">تاریخ درخواست</th>
                  <th className="px-4 py-3 font-medium">جزئیات</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-muted/30">
                    <td className="px-4 py-4 font-medium">
                      {request.orderNumber}
                    </td>
                    <td className="max-w-56 truncate px-4 py-4">
                      {request.reason}
                    </td>
                    <td className="px-4 py-4">
                      {request.items.length.toLocaleString("fa-IR")}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[request.status]}`}>
                        {statusLabels[request.status]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                      {formatDate(request.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(request)}
                      >
                        مشاهده و مدیریت
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(selected) && !action}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>جزئیات درخواست مرجوعی</DialogTitle>
            <DialogDescription>
              {selected ? `سفارش ${selected.orderNumber}` : ""}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-5">
              <div className="grid gap-3 rounded-lg bg-muted/40 p-3 text-sm sm:grid-cols-2">
                <p>شناسه درخواست: <span dir="ltr">{selected.id}</span></p>
                <p>وضعیت: {statusLabels[selected.status]}</p>
                <p>تاریخ ثبت: {formatDate(selected.createdAt)}</p>
                {selected.returnShippingProvider && (
                  <p>شرکت حمل‌ونقل: {selected.returnShippingProvider}</p>
                )}
                {selected.returnTrackingCode && (
                  <p>
                    کد رهگیری مرجوعی:{" "}
                    <span dir="ltr" className="font-medium">
                      {selected.returnTrackingCode}
                    </span>
                  </p>
                )}
                <p>دلیل: {selected.reason}</p>
                {selected.description && (
                  <p className="sm:col-span-2">توضیحات: {selected.description}</p>
                )}
                {selected.adminNote && (
                  <p className="sm:col-span-2">یادداشت مدیر: {selected.adminNote}</p>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">اقلام مرجوعی</h3>
                {selected.items.map((item) => (
                  <div key={item.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong>{item.productName}</strong>
                      <span className="text-muted-foreground">{item.sku}</span>
                    </div>
                    {item.variantName && (
                      <p className="mt-1 text-muted-foreground">{item.variantName}</p>
                    )}
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <p>قیمت واحد: {toman.format(item.unitPrice)} تومان</p>
                      <p>خریداری‌شده: {item.purchasedQuantity}</p>
                      <p>درخواست‌شده: {item.requestedQuantity}</p>
                      <p>پذیرفته‌شده: {item.acceptedQuantity}</p>
                      <p>وضعیت کالا: {item.condition}</p>
                    </div>
                    {item.inspectionNote && (
                      <p className="mt-2 text-muted-foreground">
                        یادداشت بازرسی: {item.inspectionNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {selected.refunds.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold">بازپرداخت‌ها</h3>
                  {selected.refunds.map((refund) => (
                    <div key={refund.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                      <div>
                        <p className="font-medium">{toman.format(refund.amount)} تومان</p>
                        <p className="text-muted-foreground">وضعیت: {refund.status}</p>
                      </div>
                      {refund.status === "PENDING" || refund.status === "FAILED" ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            openAction("refund");
                            setRefundId(refund.id);
                          }}
                        >
                          ثبت نتیجه
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t pt-4">
                {selected.status === "REQUESTED" && (
                  <>
                    <Button onClick={() => openAction("approve")}>تأیید درخواست</Button>
                    <Button variant="destructive" onClick={() => openAction("reject")}>رد درخواست</Button>
                  </>
                )}
                {selected.status === "IN_TRANSIT" && (
                  <Button onClick={() => openAction("receive")}>ثبت دریافت کالا</Button>
                )}
                {selected.status === "RECEIVED" && (
                  <Button onClick={() => openAction("start-inspection")}>شروع بازرسی</Button>
                )}
                {selected.status === "INSPECTING" && (
                  <Button onClick={() => openAction("inspect")}>ثبت نتیجه بازرسی</Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(action)}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{actionTitle()}</DialogTitle>
            <DialogDescription>
              اطلاعات را با دقت وارد و ثبت کنید.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submitAction} className="space-y-4">
            {action === "approve" && (
              <>
                <label className="block space-y-2 text-sm">
                  <span>شرکت ارسال (اختیاری)</span>
                  <input
                    value={shippingProvider}
                    onChange={(event) => setShippingProvider(event.target.value)}
                    className="h-10 w-full rounded-md border bg-background px-3"
                  />
                </label>
                <p className="text-xs text-muted-foreground">
                  پس از تأیید، مشتری می‌تواند کالا را برای بازگشت ارسال کند.
                </p>
              </>
            )}



            {action === "inspect" && selected && (
              <div className="max-h-80 space-y-4 overflow-y-auto">
                {selected.items.map((item) => (
                  <div key={item.id} className="space-y-3 rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        تعداد درخواستی: {item.requestedQuantity}
                      </p>
                    </div>
                    <label className="block space-y-1 text-sm">
                      <span>تعداد پذیرفته‌شده</span>
                      <input
                        name={`accepted-${item.id}`}
                        type="number"
                        min="0"
                        max={item.requestedQuantity}
                        defaultValue={item.requestedQuantity}
                        required
                        className="h-10 w-full rounded-md border bg-background px-3"
                      />
                    </label>
                    <label className="block space-y-1 text-sm">
                      <span>وضعیت کالا</span>
                      <select
                        name={`condition-${item.id}`}
                        defaultValue="SELLABLE"
                        required
                        className="h-10 w-full rounded-md border bg-background px-3"
                      >
                        <option value="SELLABLE">سالم و قابل فروش</option>
                        <option value="DAMAGED">آسیب‌دیده</option>
                        <option value="WRONG_ITEM">کالای اشتباه</option>
                        <option value="INCOMPLETE">ناقص</option>
                      </select>
                    </label>
                    <label className="block space-y-1 text-sm">
                      <span>یادداشت بازرسی</span>
                      <input
                        name={`note-${item.id}`}
                        className="h-10 w-full rounded-md border bg-background px-3"
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}

            {action === "refund" && (
              <>
                <label className="block space-y-2 text-sm">
                  <span>نتیجه بازپرداخت</span>
                  <select
                    value={refundStatus}
                    onChange={(event) =>
                      setRefundStatus(event.target.value as "SUCCEEDED" | "FAILED")
                    }
                    className="h-10 w-full rounded-md border bg-background px-3"
                  >
                    <option value="SUCCEEDED">موفق</option>
                    <option value="FAILED">ناموفق</option>
                  </select>
                </label>
                <label className="block space-y-2 text-sm">
                  <span>شناسه پیگیری ارائه‌دهنده (اختیاری)</span>
                  <input
                    value={refundReference}
                    onChange={(event) => setRefundReference(event.target.value)}
                    className="h-10 w-full rounded-md border bg-background px-3"
                  />
                </label>
                <p className="text-xs text-muted-foreground">
                  این عملیات فقط نتیجه را در سیستم ثبت می‌کند و انتقال واقعی وجه انجام نمی‌دهد.
                </p>
                <label className="block space-y-2 text-sm">
                  <span>یادداشت</span>
                  <Textarea
                    value={refundNote}
                    onChange={(event) => setRefundNote(event.target.value)}
                  />
                </label>
              </>
            )}

            {action !== "refund" && action !== "inspect" && (
              <label className="block space-y-2 text-sm">
                <span>{action === "reject" ? "دلیل رد درخواست" : "یادداشت مدیر (اختیاری)"}</span>
                <Textarea
                  value={adminNote}
                  onChange={(event) => setAdminNote(event.target.value)}
                  required={action === "reject"}
                  minLength={action === "reject" ? 3 : undefined}
                />
              </label>
            )}

            {action === "inspect" && (
              <label className="block space-y-2 text-sm">
                <span>یادداشت کلی بازرسی</span>
                <Textarea
                  value={adminNote}
                  onChange={(event) => setAdminNote(event.target.value)}
                />
              </label>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog} disabled={isPending}>
                انصراف
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "در حال ثبت..." : "ثبت عملیات"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}