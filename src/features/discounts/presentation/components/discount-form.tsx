"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import {
  useCreateDiscount,
  useDiscountById,
  useUpdateDiscount,
  type DiscountInput,
  type DiscountType,
} from "../hooks/use-discounts";

type DiscountFormProps = {
  discountId?: string;
  onClose: () => void;
};

type FormValues = {
  name: string;
  description: string;
  type: DiscountType;
  value: string;
  minOrderAmount: string;
  maxDiscountAmount: string;
  usageLimit: string;
  perUserLimit: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
};

const initialValues: FormValues = {
  name: "",
  description: "",
  type: "PERCENTAGE",
  value: "",
  minOrderAmount: "",
  maxDiscountAmount: "",
  usageLimit: "",
  perUserLimit: "",
  startsAt: "",
  endsAt: "",
  isActive: true,
};

function toLocalDateTime(value: string | Date) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function nullableNumber(value: string) {
  if (!value.trim()) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toDiscountInput(values: FormValues): DiscountInput {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    type: values.type,
    value: Number(values.value),
    minOrderAmount: nullableNumber(values.minOrderAmount),
    maxDiscountAmount: nullableNumber(values.maxDiscountAmount),
    usageLimit: nullableNumber(values.usageLimit),
    perUserLimit: nullableNumber(values.perUserLimit),
    startsAt: new Date(values.startsAt).toISOString(),
    endsAt: new Date(values.endsAt).toISOString(),
    isActive: values.isActive,
  };
}

const inputClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

const labelClass = "text-sm font-medium";

export function DiscountForm({
  discountId,
  onClose,
}: DiscountFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);

  const {
    data: discount,
    isLoading: isDiscountLoading,
    isError: isDiscountError,
    error: discountError,
  } = useDiscountById(discountId);

  const createDiscount = useCreateDiscount();
  const updateDiscount = useUpdateDiscount();

  const isEditing = Boolean(discountId);
  const isPending =
    createDiscount.isPending || updateDiscount.isPending;

  useEffect(() => {
    if (!discount) return;

    setValues({
      name: discount.name,
      description: discount.description ?? "",
      type: discount.type,
      value: String(discount.value),
      minOrderAmount: discount.minOrderAmount?.toString() ?? "",
      maxDiscountAmount: discount.maxDiscountAmount?.toString() ?? "",
      usageLimit: discount.usageLimit?.toString() ?? "",
      perUserLimit: discount.perUserLimit?.toString() ?? "",
      startsAt: toLocalDateTime(discount.startsAt),
      endsAt: toLocalDateTime(discount.endsAt),
      isActive: discount.isActive,
    });
  }, [discount]);

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!values.name.trim() || values.name.trim().length < 2) {
      toast.error("نام تخفیف باید حداقل ۲ کاراکتر باشد.");
      return;
    }

    const numericValue = Number(values.value);

    if (!values.value.trim() || !Number.isFinite(numericValue) || numericValue <= 0) {
      toast.error("مقدار تخفیف باید عددی بزرگ‌تر از صفر باشد.");
      return;
    }

    if (values.type === "PERCENTAGE" && numericValue > 100) {
      toast.error("درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد.");
      return;
    }

    if (!values.startsAt || !values.endsAt) {
      toast.error("تاریخ شروع و پایان تخفیف را مشخص کنید.");
      return;
    }

    if (new Date(values.endsAt) <= new Date(values.startsAt)) {
      toast.error("تاریخ پایان باید بعد از تاریخ شروع باشد.");
      return;
    }

    const optionalNumericFields = [
      ["حداقل مبلغ سفارش", values.minOrderAmount, false],
      ["سقف مبلغ تخفیف", values.maxDiscountAmount, false],
      ["محدودیت استفاده", values.usageLimit, true],
      ["محدودیت استفاده برای هر کاربر", values.perUserLimit, true],
    ] as const;

    for (const [label, rawValue, mustBeInteger] of optionalNumericFields) {
      if (!rawValue.trim()) continue;

      const number = Number(rawValue);

      if (
        !Number.isFinite(number) ||
        number < 0 ||
        (mustBeInteger && (!Number.isInteger(number) || number === 0))
      ) {
        toast.error(`${label} مقدار معتبری ندارد.`);
        return;
      }
    }

    try {
      const input = toDiscountInput(values);

      if (isEditing && discountId) {
        await updateDiscount.mutateAsync({
          id: discountId,
          input,
        });

        toast.success("تخفیف با موفقیت ویرایش شد.");
      } else {
        await createDiscount.mutateAsync(input);
        toast.success("تخفیف با موفقیت ایجاد شد.");
      }

      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ذخیره تخفیف با مشکل مواجه شد.",
      );
    }
  }

  if (isEditing && isDiscountLoading) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        dir="rtl"
      >
        <div className="rounded-xl bg-background p-8 text-sm">
          در حال دریافت اطلاعات تخفیف...
        </div>
      </div>
    );
  }

  if (isEditing && (isDiscountError || !discount)) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        dir="rtl"
      >
        <div className="w-full max-w-md space-y-4 rounded-xl bg-background p-6">
          <p className="text-sm text-destructive">
            {discountError instanceof Error
              ? discountError.message
              : "دریافت اطلاعات تخفیف با مشکل مواجه شد."}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border px-4 py-2 text-sm"
          >
            بستن
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      dir="rtl"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="discount-form-title"
        className="my-8 w-full max-w-3xl space-y-6 rounded-xl bg-background p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="discount-form-title" className="text-xl font-semibold">
              {isEditing ? "ویرایش تخفیف" : "ایجاد تخفیف جدید"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              اطلاعات و شرایط تخفیف را وارد کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="بستن"
            className="rounded-md px-3 py-1 text-lg text-muted-foreground hover:bg-muted disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="discount-name" className={labelClass}>
                نام تخفیف *
              </label>
              <input
                id="discount-name"
                required
                minLength={2}
                maxLength={150}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={inputClass}
                placeholder="مثلاً تخفیف ویژه زمستان"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="discount-description" className={labelClass}>
                توضیحات
              </label>
              <textarea
                id="discount-description"
                value={values.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                rows={3}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                placeholder="توضیحات اختیاری تخفیف..."
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-type" className={labelClass}>
                نوع تخفیف *
              </label>
              <select
                id="discount-type"
                value={values.type}
                onChange={(event) =>
                  updateField("type", event.target.value as DiscountType)
                }
                className={inputClass}
              >
                <option value="PERCENTAGE">درصدی</option>
                <option value="FIXED_AMOUNT">مبلغ ثابت</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-value" className={labelClass}>
                {values.type === "PERCENTAGE"
                  ? "درصد تخفیف *"
                  : "مبلغ تخفیف (تومان) *"}
              </label>
              <input
                id="discount-value"
                type="number"
                required
                min="0.01"
                max={values.type === "PERCENTAGE" ? 100 : undefined}
                step="any"
                value={values.value}
                onChange={(event) => updateField("value", event.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-min-order" className={labelClass}>
                حداقل مبلغ سفارش (تومان)
              </label>
              <input
                id="discount-min-order"
                type="number"
                min="0"
                value={values.minOrderAmount}
                onChange={(event) =>
                  updateField("minOrderAmount", event.target.value)
                }
                className={inputClass}
                placeholder="بدون محدودیت"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-max-amount" className={labelClass}>
                سقف مبلغ تخفیف (تومان)
              </label>
              <input
                id="discount-max-amount"
                type="number"
                min="0"
                value={values.maxDiscountAmount}
                onChange={(event) =>
                  updateField("maxDiscountAmount", event.target.value)
                }
                className={inputClass}
                placeholder="بدون سقف"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-usage-limit" className={labelClass}>
                حداکثر دفعات استفاده
              </label>
              <input
                id="discount-usage-limit"
                type="number"
                min="1"
                step="1"
                value={values.usageLimit}
                onChange={(event) =>
                  updateField("usageLimit", event.target.value)
                }
                className={inputClass}
                placeholder="بدون محدودیت"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-user-limit" className={labelClass}>
                محدودیت استفاده برای هر کاربر
              </label>
              <input
                id="discount-user-limit"
                type="number"
                min="1"
                step="1"
                value={values.perUserLimit}
                onChange={(event) =>
                  updateField("perUserLimit", event.target.value)
                }
                className={inputClass}
                placeholder="بدون محدودیت"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-starts-at" className={labelClass}>
                تاریخ و ساعت شروع *
              </label>
              <input
                id="discount-starts-at"
                type="datetime-local"
                required
                value={values.startsAt}
                onChange={(event) =>
                  updateField("startsAt", event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount-ends-at" className={labelClass}>
                تاریخ و ساعت پایان *
              </label>
              <input
                id="discount-ends-at"
                type="datetime-local"
                required
                value={values.endsAt}
                onChange={(event) =>
                  updateField("endsAt", event.target.value)
                }
                className={inputClass}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(event) =>
                updateField("isActive", event.target.checked)
              }
              className="size-4 accent-primary"
            />
            <span className="text-sm">تخفیف فعال باشد</span>
          </label>

          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="h-10 rounded-md border px-5 text-sm disabled:opacity-50"
            >
              انصراف
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-md bg-primary px-5 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending
                ? "در حال ذخیره..."
                : isEditing
                  ? "ذخیره تغییرات"
                  : "ایجاد تخفیف"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}