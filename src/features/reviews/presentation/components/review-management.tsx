"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";

type ReviewItem = {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  status: ReviewStatus;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
  };
  product: {
    id: string;
    name: string;
  };
};

type ReviewResult = {
  items: ReviewItem[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type EditForm = {
  id: string;
  rating: number;
  title: string;
  comment: string;
};

const statusLabels: Record<ReviewStatus, string> = {
  PENDING: "در انتظار تأیید",
  APPROVED: "تأییدشده",
  REJECTED: "ردشده",
  HIDDEN: "مخفی‌شده",
};

const statusStyles: Record<ReviewStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  HIDDEN: "bg-gray-100 text-gray-700",
};

export function ReviewManagement() {
  const [status, setStatus] = useState<ReviewStatus | "">("");
  const [productId, setProductId] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditForm | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ReviewItem | null>(null);

  async function load() {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status) params.set("status", status);
      if (productId.trim()) params.set("productId", productId.trim());

      const response = await fetch(`/api/admin/reviews?${params}`);
      const result = (await response.json()) as ApiResponse<ReviewResult>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "دریافت دیدگاه‌ها با مشکل مواجه شد.");
      }

      setData(result.data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "دریافت دیدگاه‌ها با مشکل مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // بارگذاری با تغییر فیلتر، صفحه یا عملیات موفق انجام می‌شود.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, productId, refresh]);

  async function updateStatus(id: string, nextStatus: ReviewStatus) {
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = (await response.json()) as ApiResponse<ReviewItem>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تغییر وضعیت دیدگاه انجام نشد.");
      }

      toast.success("وضعیت دیدگاه تغییر کرد.");
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تغییر وضعیت انجام نشد.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function saveEdit() {
    if (!editing) return;

    setBusyId(editing.id);

    try {
      const response = await fetch(`/api/admin/reviews/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: editing.rating,
          title: editing.title.trim() || undefined,
          comment: editing.comment.trim(),
        }),
      });

      const result = (await response.json()) as ApiResponse<ReviewItem>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "ویرایش دیدگاه انجام نشد.");
      }

      toast.success("دیدگاه ویرایش شد.");
      setEditing(null);
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ویرایش دیدگاه انجام نشد.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeReview() {
    if (!pendingDelete) return;

    setBusyId(pendingDelete.id);

    try {
      const response = await fetch(`/api/admin/reviews/${pendingDelete.id}`, {
        method: "DELETE",
      });

      const result = (await response.json()) as ApiResponse<ReviewItem>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "حذف دیدگاه انجام نشد.");
      }

      toast.success("دیدگاه حذف شد.");
      setPendingDelete(null);
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "حذف دیدگاه انجام نشد.",
      );
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, data?.pagination.totalPages ?? 1);

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">مدیریت نظرات محصولات</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          بررسی، تأیید، ویرایش و مدیریت نظرات ثبت‌شده برای محصولات
        </p>
      </div>

      <section className="grid gap-3 rounded-xl border bg-background p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="review-status" className="text-sm font-medium">
            وضعیت نظر
          </label>
          <select
            id="review-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ReviewStatus | "");
              setPage(1);
            }}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="PENDING">در انتظار تأیید</option>
            <option value="APPROVED">تأییدشده</option>
            <option value="REJECTED">ردشده</option>
            <option value="HIDDEN">مخفی‌شده</option>
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="review-product-id" className="text-sm font-medium">
            شناسه محصول
          </label>
          <input
            id="review-product-id"
            value={productId}
            onChange={(event) => {
              setProductId(event.target.value);
              setPage(1);
            }}
            placeholder="شناسه محصول را وارد کنید"
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </div>
      </section>

      <section className="space-y-3">
        {loading ? (
          <div className="rounded-xl border p-10 text-center text-sm text-muted-foreground">
            در حال دریافت نظرات...
          </div>
        ) : !data?.items.length ? (
          <div className="rounded-xl border p-10 text-center text-sm text-muted-foreground">
            نظری با این مشخصات پیدا نشد.
          </div>
        ) : (
          data.items.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-xl border bg-background p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {item.user.name || "کاربر"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.user.email || "—"} ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("fa-IR")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                  >
                    {statusLabels[item.status]}
                  </span>

                  {item.isVerifiedPurchase && (
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-800">
                      خرید تأییدشده
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">{item.product.name}</p>
                <p className="text-sm text-yellow-600">
                  {"★".repeat(item.rating)}
                  <span className="text-muted-foreground">
                    {"☆".repeat(5 - item.rating)}
                  </span>
                  <span className="mr-2 text-xs text-muted-foreground">
                    ({item.rating} از ۵)
                  </span>
                </p>
                {item.title && <h2 className="font-semibold">{item.title}</h2>}
                <p className="whitespace-pre-wrap text-sm leading-7">
                  {item.comment}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-t pt-3">
                {item.status !== "APPROVED" && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void updateStatus(item.id, "APPROVED")}
                    className="rounded-md border border-green-600/30 px-3 py-1.5 text-xs text-green-700 hover:bg-green-50 disabled:opacity-50"
                  >
                    تأیید
                  </button>
                )}

                {item.status !== "REJECTED" && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void updateStatus(item.id, "REJECTED")}
                    className="rounded-md border border-red-600/30 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    رد
                  </button>
                )}

                {item.status !== "HIDDEN" && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void updateStatus(item.id, "HIDDEN")}
                    className="rounded-md border px-3 py-1.5 text-xs hover:bg-muted disabled:opacity-50"
                  >
                    مخفی‌کردن
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() =>
                    setEditing({
                      id: item.id,
                      rating: item.rating,
                      title: item.title ?? "",
                      comment: item.comment,
                    })
                  }
                  className="rounded-md border px-3 py-1.5 text-xs hover:bg-muted disabled:opacity-50"
                >
                  ویرایش
                </button>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => setPendingDelete(item)}
                  className="rounded-md border border-destructive/30 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  حذف
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            صفحه {page} از {totalPages} · {data.pagination.totalItems} نظر
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              className="rounded-md border px-3 py-2 disabled:opacity-40"
            >
              قبلی
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
              className="rounded-md border px-3 py-2 disabled:opacity-40"
            >
              بعدی
            </button>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-review-title"
            className="w-full max-w-lg space-y-5 rounded-xl border bg-background p-6 shadow-xl"
          >
            <h2 id="edit-review-title" className="text-lg font-semibold">
              ویرایش نظر
            </h2>

            <div className="space-y-2">
              <label htmlFor="edit-review-rating" className="text-sm font-medium">
                امتیاز
              </label>
              <select
                id="edit-review-rating"
                value={editing.rating}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    rating: Number(event.target.value),
                  })
                }
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} از ۵
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-review-title" className="text-sm font-medium">
                عنوان
              </label>
              <input
                id="edit-review-title"
                maxLength={120}
                value={editing.title}
                onChange={(event) =>
                  setEditing({ ...editing, title: event.target.value })
                }
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-review-comment" className="text-sm font-medium">
                متن نظر
              </label>
              <textarea
                id="edit-review-comment"
                rows={5}
                maxLength={3000}
                value={editing.comment}
                onChange={(event) =>
                  setEditing({ ...editing, comment: event.target.value })
                }
                className="w-full rounded-md border bg-background p-3 text-sm leading-7"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busyId === editing.id}
                onClick={() => setEditing(null)}
                className="rounded-md border px-4 py-2 text-sm"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={
                  busyId === editing.id || editing.comment.trim().length < 5
                }
                onClick={() => void saveEdit()}
                className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
              >
                {busyId === editing.id ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </div>
          </section>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-review-title"
            className="w-full max-w-md space-y-5 rounded-xl border bg-background p-6 shadow-xl"
          >
            <div className="space-y-2">
              <h2 id="delete-review-title" className="text-lg font-semibold">
                حذف نظر
              </h2>
              <p className="text-sm leading-7 text-muted-foreground">
                آیا از حذف نظر محصول «{pendingDelete.product.name}» اطمینان
                دارید؟ این عملیات قابل بازگشت نیست.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busyId === pendingDelete.id}
                onClick={() => setPendingDelete(null)}
                className="rounded-md border px-4 py-2 text-sm"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={busyId === pendingDelete.id}
                onClick={() => void removeReview()}
                className="rounded-md bg-destructive px-4 py-2 text-sm text-destructive-foreground disabled:opacity-50"
              >
                {busyId === pendingDelete.id ? "در حال حذف..." : "حذف نظر"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}