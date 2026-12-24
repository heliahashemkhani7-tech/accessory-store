"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type ReportStatus = "PENDING" | "REVIEWED" | "DISMISSED";

type ReviewReportItem = {
  id: string;
  reviewId: string;
  reporterId: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    name: string | null;
    email: string | null;
  };
  review: {
    id: string;
    rating: number;
    title: string | null;
    comment: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";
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
};

type ReportResult = {
  items: ReviewReportItem[];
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

const statusLabels: Record<ReportStatus, string> = {
  PENDING: "در انتظار بررسی",
  REVIEWED: "بررسی‌شده",
  DISMISSED: "نامعتبر",
};

const statusStyles: Record<ReportStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  REVIEWED: "bg-green-100 text-green-800",
  DISMISSED: "bg-gray-100 text-gray-700",
};

export function ReviewReportManagement() {
  const [status, setStatus] = useState<ReportStatus | "">("PENDING");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ReportResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status) params.set("status", status);

      const response = await fetch(`/api/admin/review-reports?${params}`);
      const result = (await response.json()) as ApiResponse<ReportResult>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "دریافت گزارش‌ها با مشکل مواجه شد.");
      }

      setData(result.data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "دریافت گزارش‌ها با مشکل مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // بارگذاری با تغییر فیلتر، صفحه یا عملیات موفق انجام می‌شود.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, refresh]);

  async function updateStatus(id: string, nextStatus: "REVIEWED" | "DISMISSED") {
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/review-reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = (await response.json()) as ApiResponse<ReviewReportItem>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تغییر وضعیت گزارش انجام نشد.");
      }

      toast.success("وضعیت گزارش تغییر کرد.");
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تغییر وضعیت انجام نشد.",
      );
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, data?.pagination.totalPages ?? 1);

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">گزارش تخلف نظرات</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          بررسی گزارش‌های ثبت‌شده برای نظرات محصولات
        </p>
      </div>

      <section className="rounded-xl border bg-background p-4">
        <div className="max-w-sm space-y-2">
          <label htmlFor="report-status" className="text-sm font-medium">
            وضعیت گزارش
          </label>
          <select
            id="report-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ReportStatus | "");
              setPage(1);
            }}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">همه گزارش‌ها</option>
            <option value="PENDING">در انتظار بررسی</option>
            <option value="REVIEWED">بررسی‌شده</option>
            <option value="DISMISSED">نامعتبر</option>
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {loading ? (
          <div className="rounded-xl border p-10 text-center text-sm text-muted-foreground">
            در حال دریافت گزارش‌ها...
          </div>
        ) : !data?.items.length ? (
          <div className="rounded-xl border p-10 text-center text-sm text-muted-foreground">
            گزارشی با این مشخصات پیدا نشد.
          </div>
        ) : (
          data.items.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-xl border bg-background p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    گزارش از طرف {item.reporter.name || "کاربر"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.reporter.email || "—"} ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("fa-IR")}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                >
                  {statusLabels[item.status]}
                </span>
              </div>

              <div className="rounded-lg bg-muted/50 p-3">
                <p className="mb-2 text-sm font-medium">دلیل گزارش</p>
                <p className="whitespace-pre-wrap text-sm leading-7">
                  {item.reason}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium">
                    محصول: {item.review.product.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    نویسنده نظر: {item.review.user.name || "کاربر"} ·{" "}
                    {item.review.user.email || "—"}
                  </p>
                </div>

                <div className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {item.review.title || "بدون عنوان"}
                    </p>
                    <span className="text-sm text-yellow-600">
                      {"★".repeat(item.review.rating)}
                      <span className="text-muted-foreground">
                        {"☆".repeat(5 - item.review.rating)}
                      </span>
                      <span className="mr-2 text-xs text-muted-foreground">
                        ({item.review.rating} از ۵)
                      </span>
                    </span>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
                    {item.review.comment}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-muted px-2.5 py-1">
                      وضعیت نظر: {({ PENDING: "در انتظار بررسی", APPROVED: "تأییدشده", REJECTED: "ردشده", HIDDEN: "مخفی‌شده" } as Record<string, string>)[item.review.status] ?? item.review.status}
                    </span>
                    {item.review.isVerifiedPurchase && (
                      <span className="rounded-full bg-blue-100 px-2.5 py-1 text-blue-800">
                        خرید تأییدشده
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {item.status === "PENDING" && (
                <div className="flex flex-wrap gap-2 border-t pt-3">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void updateStatus(item.id, "REVIEWED")}
                    className="rounded-md border border-green-600/30 px-3 py-1.5 text-xs text-green-700 hover:bg-green-50 disabled:opacity-50"
                  >
                    علامت‌گذاری به‌عنوان بررسی‌شده
                  </button>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void updateStatus(item.id, "DISMISSED")}
                    className="rounded-md border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted disabled:opacity-50"
                  >
                    نامعتبر بودن گزارش
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </section>

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            صفحه {page} از {totalPages} · {data.pagination.totalItems} گزارش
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
    </div>
  );
}