"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import {
  useCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  type Coupon,
} from "../hooks/use-discounts";

type CouponManagementProps = {
  discountId: string;
  discountName: string;
  onClose: () => void;
};

const inputClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

export function CouponManagement({
  discountId,
  discountName,
  onClose,
}: CouponManagementProps) {
  const [code, setCode] = useState("");
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [editingCode, setEditingCode] = useState("");

  const {
    data: coupons,
    isLoading,
    isError,
    error,
    refetch,
  } = useCoupons(discountId);

  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();

  const isPending =
    createCoupon.isPending || updateCoupon.isPending;

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedCode = code.trim().toUpperCase();

    if (normalizedCode.length < 3 || normalizedCode.length > 50) {
      toast.error("کد کوپن باید بین ۳ تا ۵۰ کاراکتر باشد.");
      return;
    }

    try {
      await createCoupon.mutateAsync({
        discountId,
        input: { code: normalizedCode },
      });

      setCode("");
      toast.success("کوپن با موفقیت ایجاد شد.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ایجاد کوپن با مشکل مواجه شد.",
      );
    }
  }

  function startEditing(coupon: Coupon) {
    setEditingCoupon(coupon);
    setEditingCode(coupon.code);
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingCoupon) return;

    const normalizedCode = editingCode.trim().toUpperCase();

    if (normalizedCode.length < 3 || normalizedCode.length > 50) {
      toast.error("کد کوپن باید بین ۳ تا ۵۰ کاراکتر باشد.");
      return;
    }

    try {
      await updateCoupon.mutateAsync({
        discountId,
        couponId: editingCoupon.id,
        input: { code: normalizedCode },
      });

      setEditingCoupon(null);
      setEditingCode("");
      toast.success("کد کوپن با موفقیت ویرایش شد.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ویرایش کوپن با مشکل مواجه شد.",
      );
    }
  }

  async function toggleCoupon(coupon: Coupon) {
    try {
      await updateCoupon.mutateAsync({
        discountId,
        couponId: coupon.id,
        input: { isActive: !coupon.isActive },
      });

      toast.success(
        coupon.isActive
          ? "کوپن با موفقیت غیرفعال شد."
          : "کوپن با موفقیت فعال شد.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "تغییر وضعیت کوپن با مشکل مواجه شد.",
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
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
        aria-labelledby="coupon-management-title"
        className="my-8 w-full max-w-2xl space-y-6 rounded-xl bg-background p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="coupon-management-title"
              className="text-xl font-semibold"
            >
              مدیریت کوپن‌ها
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              کوپن‌های تخفیف «{discountName}»
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="rounded-md px-3 py-1 text-lg text-muted-foreground hover:bg-muted"
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleCreate}
          className="flex flex-wrap items-end gap-3 rounded-lg border p-4"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <label htmlFor="new-coupon-code" className="text-sm font-medium">
              کد کوپن جدید
            </label>
            <input
              id="new-coupon-code"
              required
              minLength={3}
              maxLength={50}
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              className={inputClass}
              placeholder="مثلاً WINTER2026"
              dir="ltr"
            />
          </div>

          <button
            type="submit"
            disabled={createCoupon.isPending}
            className="h-10 rounded-md bg-primary px-5 text-sm text-primary-foreground disabled:opacity-50"
          >
            {createCoupon.isPending ? "در حال ایجاد..." : "افزودن کوپن"}
          </button>
        </form>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">فهرست کوپن‌ها</h3>
            <span className="text-xs text-muted-foreground">
              {coupons?.length ?? 0} کوپن
            </span>
          </div>

          {isLoading ? (
            <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
              در حال دریافت کوپن‌ها...
            </div>
          ) : isError ? (
            <div className="space-y-3 rounded-lg border p-8 text-center">
              <p className="text-sm text-destructive">
                {error instanceof Error
                  ? error.message
                  : "دریافت کوپن‌ها با مشکل مواجه شد."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
              >
                تلاش مجدد
              </button>
            </div>
          ) : !coupons?.length ? (
            <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
              هنوز کوپنی برای این تخفیف ایجاد نشده است.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[480px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">کد کوپن</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">تاریخ ایجاد</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <span
                          dir="ltr"
                          className="inline-block font-mono font-medium"
                        >
                          {coupon.code}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            coupon.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {coupon.isActive ? "فعال" : "غیرفعال"}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(coupon.createdAt).toLocaleDateString("fa-IR")}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditing(coupon)}
                            className="rounded-md px-2 py-1.5 text-xs hover:bg-muted"
                          >
                            ویرایش کد
                          </button>

                          <button
                            type="button"
                            disabled={updateCoupon.isPending}
                            onClick={() => toggleCoupon(coupon)}
                            className={`rounded-md px-2 py-1.5 text-xs disabled:opacity-50 ${
                              coupon.isActive
                                ? "text-destructive hover:bg-destructive/10"
                                : "text-green-700 hover:bg-green-50"
                            }`}
                          >
                            {coupon.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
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

        <div className="flex justify-end border-t pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-md border px-5 text-sm hover:bg-muted"
          >
            بستن
          </button>
        </div>
      </div>

      {editingCoupon && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isPending) {
              setEditingCoupon(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-coupon-title"
            className="w-full max-w-md space-y-5 rounded-xl bg-background p-6 shadow-xl"
          >
            <div>
              <h3 id="edit-coupon-title" className="text-lg font-semibold">
                ویرایش کد کوپن
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                کد جدید را وارد کنید.
              </p>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <input
                autoFocus
                required
                minLength={3}
                maxLength={50}
                value={editingCode}
                onChange={(event) =>
                  setEditingCode(event.target.value.toUpperCase())
                }
                className={inputClass}
                dir="ltr"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={updateCoupon.isPending}
                  onClick={() => setEditingCoupon(null)}
                  className="h-10 rounded-md border px-4 text-sm"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={updateCoupon.isPending}
                  className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground disabled:opacity-50"
                >
                  {updateCoupon.isPending ? "در حال ذخیره..." : "ذخیره"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}