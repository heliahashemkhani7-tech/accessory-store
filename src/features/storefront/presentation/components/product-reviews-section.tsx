"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { ApiResponse } from "@/shared/types";

type ReviewItem = {
  id: string;
  userId?: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    name: string | null;
  };
};

type ReviewListData = {
  items: ReviewItem[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
  summary: {
    totalReviews: number;
    averageRating: number;
  };
};

type MyReviewsData = {
  items: {
    product: {
      id: string;
    };
    status: string;
  }[];
};

type OrdersData = {
  items: {
    id: string;
    status: string;
    items: {
      id: string;
      productId: string | null;
      productName: string;
      variantName: string | null;
    }[];
  }[];
};

type Props = {
  productId: string;
  isAuthenticated: boolean;
};

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "oldest", label: "قدیمی‌ترین" },
  { value: "highest", label: "بیشترین امتیاز" },
  { value: "lowest", label: "کمترین امتیاز" },
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

function Stars({
  value,
  interactive = false,
  onChange,
}: {
  value: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) =>
        interactive ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`${star} از ۵`}
            className={`text-xl transition-colors ${
              star <= value ? "text-amber-500" : "text-brand-line"
            }`}
          >
            ★
          </button>
        ) : (
          <span
            key={star}
            className={`text-base ${
              star <= value ? "text-amber-500" : "text-brand-line"
            }`}
          >
            ★
          </span>
        ),
      )}
    </div>
  );
}

export function ProductReviewsSection({
  productId,
  isAuthenticated,
}: Props) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [summary, setSummary] = useState({
    totalReviews: 0,
    averageRating: 0,
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sort, setSort] = useState("newest");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [myReviewExists, setMyReviewExists] = useState(false);
  const [isCheckingUserData, setIsCheckingUserData] = useState(isAuthenticated);
  const [userDataCheckFailed, setUserDataCheckFailed] = useState(false);
  const [deliveredItems, setDeliveredItems] = useState<
    { id: string; label: string }[]
  >([]);
  const [selectedOrderItemId, setSelectedOrderItemId] = useState("");

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [reportingReviewId, setReportingReviewId] = useState<string | null>(
    null,
  );
  const [reportReason, setReportReason] = useState("");
  const [isReporting, setIsReporting] = useState(false);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        sort,
        verifiedOnly: String(verifiedOnly),
      });

      const response = await fetch(
        `/api/products/${encodeURIComponent(productId)}/reviews?${params}`,
      );
      const result =
        (await response.json()) as ApiResponse<ReviewListData>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "دریافت دیدگاه‌ها انجام نشد.");
      }

      setReviews(result.data.items);
      setSummary(result.data.summary);
      setTotalPages(Math.max(1, result.data.pagination.totalPages));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "دریافت دیدگاه‌ها انجام نشد.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, productId, sort, verifiedOnly]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!isAuthenticated) { setIsCheckingUserData(false); return; }
    setIsCheckingUserData(true);
    setUserDataCheckFailed(false);

    let cancelled = false;

    async function loadUserData() {
      try {
        const [reviewsResponse, ordersResponse] = await Promise.all([
          fetch("/api/reviews/me?page=1&limit=50"),
          fetch("/api/orders?page=1&limit=100&status=DELIVERED"),
        ]);

        const [reviewsResult, ordersResult] = await Promise.all([
          reviewsResponse.json() as Promise<ApiResponse<MyReviewsData>>,
          ordersResponse.json() as Promise<ApiResponse<OrdersData>>,
        ]);

        if (!reviewsResponse.ok || !reviewsResult.success) {
          throw new Error(
            reviewsResult.message || "دریافت دیدگاه‌های شما انجام نشد.",
          );
        }

        if (!ordersResponse.ok || !ordersResult.success) {
          throw new Error(
            ordersResult.message || "دریافت سفارش‌های شما انجام نشد.",
          );
        }

        if (cancelled) return;

        setMyReviewExists(
          reviewsResult.data.items.some(
            (review) => review.product.id === productId,
          ),
        );

        const items = ordersResult.data.items
          .filter((order) => order.status === "DELIVERED")
          .flatMap((order) => order.items)
          .filter((item) => item.productId === productId);

        const uniqueItems = Array.from(
          new Map(items.map((item) => [item.id, item])).values(),
        );

        setDeliveredItems(
          uniqueItems.map((item) => ({
            id: item.id,
            label: [
              item.productName,
              item.variantName,
            ]
              .filter(Boolean)
              .join(" - "),
          })),
        );
      } catch {
        if (!cancelled) {
          setDeliveredItems([]);
          setUserDataCheckFailed(true);
        }
      } finally {
        if (!cancelled) {
          setIsCheckingUserData(false);
        }
      }
    }

    void loadUserData();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, productId]);

  const formattedAverage = useMemo(
    () =>
      new Intl.NumberFormat("fa-IR", {
        maximumFractionDigits: 1,
      }).format(summary.averageRating),
    [summary.averageRating],
  );

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isAuthenticated) {
      toast.error("برای ثبت دیدگاه ابتدا وارد حساب کاربری شوید.");
      return;
    }

    if (myReviewExists) {
      toast.error("شما قبلاً برای این محصول دیدگاه ثبت کرده‌اید.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `/api/products/${encodeURIComponent(productId)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rating,
            title: title.trim() || undefined,
            comment: comment.trim(),
            orderItemId: selectedOrderItemId || undefined,
          }),
        },
      );

      const result = (await response.json()) as ApiResponse<{
        id: string;
        status: string;
      }>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "ثبت دیدگاه انجام نشد.");
      }

      toast.success("دیدگاه شما ثبت شد و در انتظار تأیید است.");
      setMyReviewExists(true);
      setTitle("");
      setComment("");
      setRating(5);
      setSelectedOrderItemId("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ثبت دیدگاه انجام نشد.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!reportingReviewId) return;

    setIsReporting(true);

    try {
      const response = await fetch(
        `/api/reviews/${encodeURIComponent(reportingReviewId)}/report`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: reportReason.trim() }),
        },
      );

      const result = (await response.json()) as ApiResponse<{
        id: string;
        status: string;
      }>;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "ثبت گزارش انجام نشد.");
      }

      toast.success("گزارش شما ثبت شد.");
      setReportingReviewId(null);
      setReportReason("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ثبت گزارش انجام نشد.",
      );
    } finally {
      setIsReporting(false);
    }
  }

  return (
    <section
      id="product-reviews"
      className="mt-12 border-t border-brand-line pt-10"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-brand-brown">
            دیدگاه و امتیاز مشتریان
          </h2>
          <p className="mt-2 text-sm text-brand-muted">
            تجربه خرید و نظر خود را درباره این محصول با دیگران به اشتراک بگذارید.
          </p>
        </div>

        <div className="rounded-2xl border border-brand-line bg-brand-ivory px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-semibold text-brand-brown">
              {formattedAverage}
            </span>
            <Stars value={Math.round(summary.averageRating)} />
          </div>
          <p className="mt-1 text-xs text-brand-muted">
            {new Intl.NumberFormat("fa-IR").format(summary.totalReviews)} دیدگاه تأییدشده
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-brand-muted">
          مرتب‌سازی:
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-brand-line bg-white px-3 py-2 text-sm text-foreground"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-brand-muted">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(event) => {
              setVerifiedOnly(event.target.checked);
              setPage(1);
            }}
            className="size-4 accent-brand-olive"
          />
          فقط خریدهای تأییدشده
        </label>
      </div>

      {isLoading ? (
        <p className="py-10 text-center text-sm text-brand-muted">
          در حال دریافت دیدگاه‌ها...
        </p>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-line px-5 py-10 text-center">
          <p className="text-sm text-brand-muted">
            هنوز دیدگاه تأییدشده‌ای برای این محصول ثبت نشده است.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-brand-line rounded-2xl border border-brand-line">
          {reviews.map((review) => (
            <article key={review.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-brand-brown">
                    {review.user.name || "کاربر"}
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">
                    {formatDate(review.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Stars value={review.rating} />
                  {review.isVerifiedPurchase ? (
                    <span className="rounded-full bg-brand-olive/10 px-3 py-1 text-xs text-brand-olive">
                      خرید تأییدشده
                    </span>
                  ) : null}
                </div>
              </div>

              {review.title ? (
                <h3 className="mt-4 text-sm font-semibold text-brand-brown">
                  {review.title}
                </h3>
              ) : null}

              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-foreground">
                {review.comment}
              </p>

              {isAuthenticated ? (
                <div className="mt-4 text-left">
                  <button
                    type="button"
                    onClick={() => setReportingReviewId(review.id)}
                    className="text-xs text-brand-muted underline-offset-4 hover:text-brand-rose-gold hover:underline"
                  >
                    گزارش دیدگاه
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1 || isLoading}
            onClick={() => setPage((current) => current - 1)}
          >
            قبلی
          </Button>
          <span className="text-sm text-brand-muted">
            صفحه {new Intl.NumberFormat("fa-IR").format(page)} از{" "}
            {new Intl.NumberFormat("fa-IR").format(totalPages)}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages || isLoading}
            onClick={() => setPage((current) => current + 1)}
          >
            بعدی
          </Button>
        </div>
      ) : null}

      <div className="mt-10 rounded-2xl border border-brand-line bg-brand-ivory p-5 sm:p-7">
        <h3 className="text-base font-semibold text-brand-brown">
          ثبت دیدگاه شما
        </h3>

        {!isAuthenticated ? (
          <p className="mt-3 text-sm text-brand-muted">
            برای ثبت دیدگاه ابتدا وارد حساب کاربری خود شوید.
          </p>
        ) : isCheckingUserData ? (
          <p className="mt-3 text-sm text-brand-muted">
            در حال بررسی وضعیت دیدگاه شما...
          </p>
        ) : userDataCheckFailed ? (
          <p className="mt-3 text-sm text-brand-muted">
            بررسی دیدگاه‌های قبلی انجام نشد. لطفاً صفحه را دوباره بارگذاری کنید.
          </p>
        ) : myReviewExists ? (
          <p className="mt-3 text-sm text-brand-muted">
            شما قبلاً برای این محصول دیدگاه ثبت کرده‌اید. هر کاربر فقط یک‌بار می‌تواند برای هر محصول دیدگاه ثبت کند.
          </p>
        ) : (
          <form onSubmit={submitReview} className="mt-5 space-y-5">
            <div>
              <label className="mb-2 block text-sm text-brand-muted">
                امتیاز شما
              </label>
              <Stars
                value={rating}
                interactive
                onChange={setRating}
              />
            </div>

            <div>
              <label
                htmlFor={`review-title-${productId}`}
                className="mb-2 block text-sm text-brand-muted"
              >
                عنوان دیدگاه (اختیاری)
              </label>
              <input
                id={`review-title-${productId}`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                className="w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-sm outline-none focus:border-brand-olive"
                placeholder="خلاصه تجربه شما"
              />
            </div>

            <div>
              <label
                htmlFor={`review-comment-${productId}`}
                className="mb-2 block text-sm text-brand-muted"
              >
                متن دیدگاه
              </label>
              <textarea
                id={`review-comment-${productId}`}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                required
                minLength={5}
                maxLength={3000}
                rows={5}
                className="w-full resize-y rounded-xl border border-brand-line bg-white px-4 py-3 text-sm leading-7 outline-none focus:border-brand-olive"
                placeholder="تجربه خود از این محصول را بنویسید..."
              />
            </div>

            {deliveredItems.length > 0 ? (
              <div>
                <label
                  htmlFor={`review-order-item-${productId}`}
                  className="mb-2 block text-sm text-brand-muted"
                >
                  اتصال به خرید تحویل‌شده (اختیاری)
                </label>
                <select
                  id={`review-order-item-${productId}`}
                  value={selectedOrderItemId}
                  onChange={(event) =>
                    setSelectedOrderItemId(event.target.value)
                  }
                  className="w-full rounded-xl border border-brand-line bg-white px-4 py-3 text-sm"
                >
                  <option value="">ثبت دیدگاه عادی</option>
                  {deliveredItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-brand-muted">
                  فقط خریدهای تحویل‌شده امکان دریافت نشان خرید تأییدشده دارند.
                </p>
              </div>
            ) : null}

            <Button type="submit" disabled={isSubmitting || comment.trim().length < 5}>
              {isSubmitting ? "در حال ثبت..." : "ثبت دیدگاه"}
            </Button>
            <p className="text-xs text-brand-muted">
              دیدگاه شما پس از بررسی و تأیید مدیر در صفحه محصول نمایش داده می‌شود.
            </p>
          </form>
        )}
      </div>

      {reportingReviewId ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isReporting) {
              setReportingReviewId(null);
              setReportReason("");
            }
          }}
        >
          <form
            onSubmit={submitReport}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-report-title"
          >
            <h3
              id="review-report-title"
              className="text-base font-semibold text-brand-brown"
            >
              گزارش دیدگاه نامناسب
            </h3>
            <label
              htmlFor="review-report-reason"
              className="block text-sm text-brand-muted"
            >
              دلیل گزارش
            </label>
            <textarea
              id="review-report-reason"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
              minLength={5}
              maxLength={1000}
              required
              rows={4}
              className="w-full rounded-xl border border-brand-line px-4 py-3 text-sm outline-none focus:border-brand-olive"
              placeholder="دلیل گزارش این دیدگاه را توضیح دهید..."
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isReporting}
                onClick={() => {
                  setReportingReviewId(null);
                  setReportReason("");
                }}
              >
                انصراف
              </Button>
              <Button
                type="submit"
                disabled={isReporting || reportReason.trim().length < 5}
              >
                {isReporting ? "در حال ارسال..." : "ارسال گزارش"}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}