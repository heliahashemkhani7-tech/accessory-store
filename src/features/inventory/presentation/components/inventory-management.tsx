"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

import {
  useAdjustInventory,
  useDecreaseInventory,
  useIncreaseInventory,
  useInventory,
  useUpdateInventoryThreshold,
  type InventoryLogType,
} from "../hooks/use-inventory";

type Props = {
  variantId: string;
};

type Operation = "initial" | "increase" | "decrease" | "threshold";

const operationLabels: Record<InventoryLogType, string> = {
  INCREASE: "افزایش موجودی",
  DECREASE: "کاهش موجودی",
  ADJUSTMENT: "اصلاح موجودی",
  RESERVATION: "رزرو موجودی",
  RELEASE: "آزادسازی موجودی",
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function InventoryManagement({ variantId }: Props) {
  const inventoryQuery = useInventory(variantId);
  const adjustInventory = useAdjustInventory();
  const increaseInventory = useIncreaseInventory();
  const decreaseInventory = useDecreaseInventory();
  const updateThreshold = useUpdateInventoryThreshold();

  const [operation, setOperation] = useState<Operation | null>(null);
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  const inventory = inventoryQuery.data;

  const isSaving =
    adjustInventory.isPending ||
    increaseInventory.isPending ||
    decreaseInventory.isPending ||
    updateThreshold.isPending;

  function openOperation(nextOperation: Operation) {
    setOperation(nextOperation);
    setQuantity(
      nextOperation === "threshold"
        ? String(inventory?.lowStockThreshold ?? 5)
        : "",
    );
    setNote("");
    setFormError("");
  }

  function closeOperation() {
    if (isSaving) return;

    setOperation(null);
    setQuantity("");
    setNote("");
    setFormError("");
  }

  async function handleSubmit() {
    setFormError("");

    if (!operation) return;

    const value = Number(quantity);

    if (
      quantity.trim() === "" ||
      !Number.isInteger(value) ||
      value < 0 ||
      (operation !== "initial" && operation !== "threshold" && value === 0)
    ) {
      setFormError(
        operation === "initial" || operation === "threshold"
          ? "مقدار باید عدد صحیح و نامنفی باشد."
          : "تعداد باید عدد صحیح و بزرگ‌تر از صفر باشد.",
      );
      return;
    }

    try {
      if (operation === "threshold") {
        await updateThreshold.mutateAsync({
          variantId,
          threshold: value,
        });
        toast.success("حداقل موجودی هشدار به‌روزرسانی شد.");
      } else if (operation === "initial") {
        await adjustInventory.mutateAsync({
          variantId,
          input: {
            newQuantity: value,
            note: note.trim() || "ثبت اولیه موجودی",
          },
        });
        toast.success("موجودی اولیه ثبت شد.");
      } else if (operation === "increase") {
        await increaseInventory.mutateAsync({
          variantId,
          input: {
            quantity: value,
            note: note.trim() || null,
          },
        });
        toast.success("موجودی افزایش یافت.");
      } else {
        await decreaseInventory.mutateAsync({
          variantId,
          input: {
            quantity: value,
            note: note.trim() || null,
          },
        });
        toast.success("موجودی کاهش یافت.");
      }

      closeOperation();
    } catch (error) {
      const message = formatError(error, "عملیات ناموفق بود.");
      setFormError(message);
      toast.error(message);
    }
  }

  if (inventoryQuery.isLoading) {
    return (
      <div className="rounded-lg border bg-muted/20 p-4 text-center text-sm text-muted-foreground">
        در حال دریافت اطلاعات موجودی...
      </div>
    );
  }

  if (inventoryQuery.isError) {
    return (
      <div className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm text-destructive">
          دریافت اطلاعات موجودی ناموفق بود.
        </p>
        <button
          type="button"
          onClick={() => void inventoryQuery.refetch()}
          className="rounded-md border px-3 py-1.5 text-xs hover:bg-muted"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-lg border bg-muted/10 p-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-semibold">مدیریت موجودی</h4>
          <p className="mt-1 text-xs text-muted-foreground">
            کنترل تعداد کالا و مشاهده تاریخچه تغییرات
          </p>
        </div>

        {inventory && (
          <span
            className={`rounded-full px-3 py-1 text-xs ${
              inventory.isLowStock
                ? "bg-amber-100 text-amber-800"
                : "bg-green-100 text-green-800"
            }`}
          >
            {inventory.isLowStock ? "موجودی کم" : "موجودی مناسب"}
          </span>
        )}
      </div>

      <Dialog
        open={Boolean(operation)}
        onOpenChange={(open) => {
          if (!open) closeOperation();
        }}
      >
        <DialogContent
          dir="rtl"
          className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
        >
          <DialogHeader>
            <DialogTitle>
              {operation === "initial"
                ? "ثبت موجودی اولیه"
                : operation === "increase"
                  ? "افزایش موجودی"
                  : operation === "decrease"
                    ? "کاهش موجودی"
                    : "تنظیم حداقل موجودی هشدار"}
            </DialogTitle>
            <DialogDescription>
              مقدار موردنظر و توضیحات عملیات را وارد کنید.
            </DialogDescription>
          </DialogHeader>

          {operation && (
            <div
              className="space-y-4"
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  event.target instanceof HTMLInputElement
                ) {
                  event.preventDefault();
                  event.stopPropagation();
                  void handleSubmit();
                }
              }}
            >
              <div className="space-y-1.5">
                <label
                  htmlFor={`inventory-quantity-${variantId}`}
                  className="text-sm font-medium"
                >
                  {operation === "initial"
                    ? "تعداد موجودی اولیه"
                    : operation === "increase"
                      ? "تعداد برای افزایش"
                      : operation === "decrease"
                        ? "تعداد برای کاهش"
                        : "حداقل تعداد هشدار"}
                </label>
                <input
                  id={`inventory-quantity-${variantId}`}
                  type="number"
                  min={operation === "initial" || operation === "threshold" ? 0 : 1}
                  step="1"
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value);
                    setFormError("");
                  }}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-primary"
                />
              </div>

              {operation !== "threshold" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor={`inventory-note-${variantId}`}
                    className="text-sm font-medium"
                  >
                    توضیحات عملیات
                  </label>
                  <textarea
                    id={`inventory-note-${variantId}`}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={2000}
                    rows={3}
                    className="w-full rounded-lg border bg-background p-3 text-sm outline-none transition focus:border-primary"
                    placeholder="توضیحات اختیاری..."
                  />
                </div>
              )}

              {formError && (
                <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={closeOperation}
                  className="rounded-lg border px-4 py-2 text-sm transition hover:bg-muted disabled:opacity-50"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={isSaving}
                  className="rounded-lg bg-primary px-5 py-2 text-sm text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  {isSaving ? "در حال ثبت..." : "ثبت عملیات"}
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {!inventory ? (
        <div className="space-y-3 rounded-lg border border-dashed p-4 text-center">
          <p className="text-sm text-muted-foreground">
            هنوز موجودی برای این واریانت ثبت نشده است.
          </p>
          <button
            type="button"
            onClick={() => openOperation("initial")}
            className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            ثبت موجودی اولیه
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "موجودی کل", value: inventory.quantity },
              { label: "رزروشده", value: inventory.reservedQuantity },
              { label: "قابل فروش", value: inventory.availableQuantity },
              {
                label: "حداقل موجودی هشدار",
                value: inventory.lowStockThreshold,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border bg-background p-3"
              >
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-lg font-semibold tabular-nums">
                  {formatNumber(item.value)}
                </p>
                <p className="text-xs text-muted-foreground">عدد</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openOperation("increase")}
              className="rounded-md bg-primary px-3 py-2 text-xs text-primary-foreground"
            >
              افزایش موجودی
            </button>
            <button
              type="button"
              onClick={() => openOperation("decrease")}
              className="rounded-md border px-3 py-2 text-xs hover:bg-muted"
            >
              کاهش موجودی
            </button>
            <button
              type="button"
              onClick={() => openOperation("threshold")}
              className="rounded-md border px-3 py-2 text-xs hover:bg-muted"
            >
              تنظیم حد هشدار
            </button>
          </div>

          {inventory.isLowStock && (
            <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">
              موجودی قابل فروش به حد هشدار رسیده یا از آن کمتر شده است.
            </p>
          )}


          <div className="space-y-3 border-t pt-3">
            <h5 className="text-sm font-semibold">تاریخچه تغییرات موجودی</h5>

            {inventory.logs.length === 0 ? (
              <p className="py-3 text-center text-xs text-muted-foreground">
                هنوز عملیاتی ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-2">
                {inventory.logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background p-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {operationLabels[log.type]}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.note || "بدون توضیحات"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(log.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        log.type === "DECREASE"
                          ? "text-destructive"
                          : log.type === "INCREASE" ||
                              log.type === "RELEASE"
                            ? "text-green-700"
                            : ""
                      }`}
                    >
                      {log.type === "DECREASE" ||
                      log.type === "RESERVATION" ||
                      (log.type === "ADJUSTMENT" && log.quantity < 0)
                        ? "−"
                        : log.type === "INCREASE" ||
                            log.type === "RELEASE" ||
                            log.type === "ADJUSTMENT"
                          ? "+"
                          : ""}
                      {formatNumber(Math.abs(log.quantity))} عدد
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}


    </section>
  );
}

