"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  useCreateShippingMethod,
  useShippingMethods,
  useUpdateShippingMethod,
  type ShippingMethod,
  type ShippingMethodInput,
} from "../hooks/use-shipping-methods";

function formatAmount(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function ShippingMethodForm({
  method,
  onClose,
}: {
  method: ShippingMethod | null;
  onClose: () => void;
}) {
  const createMethod = useCreateShippingMethod();
  const updateMethod = useUpdateShippingMethod();

  const [name, setName] = useState(method?.name ?? "");
  const [description, setDescription] = useState(method?.description ?? "");
  const [baseCost, setBaseCost] = useState(
    String(method?.baseCost ?? 0),
  );
  const [deliveryMinDays, setDeliveryMinDays] = useState(
    String(method?.deliveryMinDays ?? 1),
  );
  const [deliveryMaxDays, setDeliveryMaxDays] = useState(
    String(method?.deliveryMaxDays ?? 3),
  );
  const [isActive, setIsActive] = useState(method?.isActive ?? true);
  const [formError, setFormError] = useState("");

  const isSaving = createMethod.isPending || updateMethod.isPending;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const parsedCost = Number(baseCost);

    if (!name.trim() || name.trim().length < 2) {
      setFormError("نام روش ارسال باید حداقل دو حرف باشد.");
      return;
    }

    if (
      baseCost.trim() === "" ||
      !Number.isSafeInteger(parsedCost) ||
      parsedCost < 0
    ) {
      setFormError("هزینه ارسال باید عدد صحیح و نامنفی باشد.");
      return;
    }

    const parsedMinDays = Number(deliveryMinDays);
    const parsedMaxDays = Number(deliveryMaxDays);

    if (
      !Number.isInteger(parsedMinDays) ||
      !Number.isInteger(parsedMaxDays) ||
      parsedMinDays < 0 ||
      parsedMaxDays > 90 ||
      parsedMinDays > parsedMaxDays
    ) {
      setFormError("بازه زمان تحویل معتبر نیست.");
      return;
    }

    const input: ShippingMethodInput = {
      name: name.trim(),
      description: description.trim() || null,
      baseCost: parsedCost,
      deliveryMinDays: parsedMinDays,
      deliveryMaxDays: parsedMaxDays,
      isActive,
    };

    try {
      if (method) {
        await updateMethod.mutateAsync({
          id: method.id,
          input,
        });
        toast.success("روش ارسال ویرایش شد.");
      } else {
        await createMethod.mutateAsync(input);
        toast.success("روش ارسال ایجاد شد.");
      }

      onClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "ذخیره روش ارسال ناموفق بود.";
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
      <div className="space-y-1.5">
        <label htmlFor="shipping-name" className="text-sm font-medium">
          نام روش ارسال
        </label>
        <input
          id="shipping-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          required
          placeholder="مثلاً ارسال با پست پیشتاز"
          className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="shipping-description" className="text-sm font-medium">
          توضیحات
        </label>
        <textarea
          id="shipping-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="توضیحات اختیاری درباره روش ارسال"
          className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="shipping-cost" className="text-sm font-medium">
          هزینه ارسال (تومان)
        </label>
        <input
          id="shipping-cost"
          type="number"
          min="0"
          step="1"
          value={baseCost}
          onChange={(event) => setBaseCost(event.target.value)}
          required
          className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="shipping-min-days" className="text-sm font-medium">
            حداقل زمان تحویل (روز)
          </label>
          <input
            id="shipping-min-days"
            type="number"
            min="0"
            max="90"
            step="1"
            value={deliveryMinDays}
            onChange={(event) => setDeliveryMinDays(event.target.value)}
            required
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="shipping-max-days" className="text-sm font-medium">
            حداکثر زمان تحویل (روز)
          </label>
          <input
            id="shipping-max-days"
            type="number"
            min="0"
            max="90"
            step="1"
            value={deliveryMaxDays}
            onChange={(event) => setDeliveryMaxDays(event.target.value)}
            required
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          className="size-4 accent-primary"
        />
        <span className="text-sm">روش ارسال فعال باشد</span>
      </label>

      {formError && (
        <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-2 border-t pt-4">
        <button
          type="button"
          disabled={isSaving}
          onClick={onClose}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-primary px-5 py-2 text-sm text-primary-foreground disabled:opacity-50"
        >
          {isSaving ? "در حال ذخیره..." : method ? "ذخیره تغییرات" : "ایجاد روش ارسال"}
        </button>
      </div>
    </form>
  );
}

export function ShippingMethodManagement() {
  const methodsQuery = useShippingMethods();
  const updateMethod = useUpdateShippingMethod();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<ShippingMethod | null>(null);

  function openCreate() {
    setEditingMethod(null);
    setIsFormOpen(true);
  }

  function openEdit(method: ShippingMethod) {
    setEditingMethod(method);
    setIsFormOpen(true);
  }

  async function toggleActive(method: ShippingMethod) {
    try {
      await updateMethod.mutateAsync({
        id: method.id,
        input: { isActive: !method.isActive },
      });

      toast.success(
        method.isActive ? "روش ارسال غیرفعال شد." : "روش ارسال فعال شد.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تغییر وضعیت ناموفق بود.",
      );
    }
  }

  const methods = methodsQuery.data ?? [];

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت روش‌های ارسال</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            تعریف هزینه و مدیریت روش‌های ارسال سفارش‌های فروشگاه
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-lg border bg-background px-4 py-2 text-sm">
            تعداد روش‌ها:
            <strong className="mr-2">{formatAmount(methods.length)}</strong>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="h-10 rounded-lg bg-primary px-4 text-sm text-primary-foreground"
          >
            افزودن روش ارسال
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border bg-background">
        {methodsQuery.isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت روش‌های ارسال...
          </div>
        ) : methodsQuery.isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {methodsQuery.error instanceof Error
                ? methodsQuery.error.message
                : "دریافت روش‌های ارسال ناموفق بود."}
            </p>
            <button
              type="button"
              onClick={() => void methodsQuery.refetch()}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش مجدد
            </button>
          </div>
        ) : methods.length === 0 ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-muted-foreground">
              هنوز روش ارسالی ثبت نشده است.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              ایجاد اولین روش ارسال
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-right text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">نام روش ارسال</th>
                  <th className="px-4 py-3 font-medium">توضیحات</th>
                  <th className="px-4 py-3 font-medium">هزینه (تومان)</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {methods.map((method) => (
                  <tr key={method.id} className="hover:bg-muted/30">
                    <td className="px-4 py-4 font-medium">{method.name}</td>
                    <td className="max-w-64 px-4 py-4 text-muted-foreground">
                      <span className="line-clamp-2">
                        {method.description || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4 tabular-nums">
                      {formatAmount(method.baseCost)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${
                          method.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {method.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(method)}
                          className="rounded-md px-3 py-1.5 text-xs hover:bg-muted"
                        >
                          ویرایش
                        </button>
                        <button
                          type="button"
                          disabled={updateMethod.isPending}
                          onClick={() => void toggleActive(method)}
                          className={`rounded-md px-3 py-1.5 text-xs disabled:opacity-50 ${
                            method.isActive
                              ? "text-destructive hover:bg-destructive/10"
                              : "text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {method.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          if (!open) setIsFormOpen(false);
        }}
      >
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingMethod ? "ویرایش روش ارسال" : "ایجاد روش ارسال"}
            </DialogTitle>
            <DialogDescription>
              اطلاعات روش ارسال را وارد کنید.
            </DialogDescription>
          </DialogHeader>
          {isFormOpen && (
            <ShippingMethodForm
              key={editingMethod?.id ?? "new"}
              method={editingMethod}
              onClose={() => setIsFormOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
