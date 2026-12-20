"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type Status = "PENDING" | "APPROVED" | "REJECTED";
type CommentItem = {
  id: string;
  name: string | null;
  email: string | null;
  content: string;
  status: Status;
  createdAt: string;
  post: { id: string; title: string; slug: string };
  user: { id: string; name: string | null; email: string | null } | null;
};
type Result = { items: CommentItem[]; pagination: { totalItems: number; totalPages: number } };
type ApiResponse<T> = { success: boolean; data: T; message?: string };

const labels: Record<Status, string> = {
  PENDING: "در انتظار تأیید",
  APPROVED: "تأییدشده",
  REJECTED: "ردشده",
};

export function CommentManagement() {
  const [status, setStatus] = useState<Status | "">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) params.set("status", status);
      const response = await fetch(`/api/admin/blog/comments?${params}`);
      const result = (await response.json()) as ApiResponse<Result>;
      if (!response.ok || !result.success) throw new Error(result.message || "دریافت دیدگاه‌ها با مشکل مواجه شد.");
      setData(result.data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "دریافت دیدگاه‌ها با مشکل مواجه شد.");
    } finally {
      setLoading(false);
    }
  }

  async function update(id: string, nextStatus: Status) {
    try {
      const response = await fetch(`/api/admin/blog/comments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = (await response.json()) as ApiResponse<CommentItem>;
      if (!response.ok || !result.success) throw new Error(result.message || "تغییر وضعیت دیدگاه با مشکل مواجه شد.");
      toast.success("وضعیت دیدگاه تغییر کرد.");
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تغییر وضعیت دیدگاه با مشکل مواجه شد.");
    }
  }

  async function remove() {
    if (!pendingDeleteId) return;

    try {
      const response = await fetch(`/api/admin/blog/comments/${pendingDeleteId}`, { method: "DELETE" });
      const result = (await response.json()) as ApiResponse<CommentItem>;
      if (!response.ok || !result.success) throw new Error(result.message || "حذف دیدگاه با مشکل مواجه شد.");
      toast.success("دیدگاه حذف شد.");
      setPendingDeleteId(null);
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف دیدگاه با مشکل مواجه شد.");
    }
  }

  // Load on filter, page, or successful mutation.
  useEffect(() => {
    void load();
    // بارگذاری فقط با تغییر فیلتر، صفحه یا نتیجه عملیات انجام می‌شود.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, refresh]);

  const totalPages = Math.max(1, data?.pagination.totalPages ?? 1);

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">مدیریت دیدگاه‌ها</h1>
        <p className="mt-2 text-sm text-muted-foreground">بررسی، تأیید و مدیریت دیدگاه‌های ثبت‌شده برای مقالات</p>
      </div>

      <div className="max-w-sm space-y-2">
        <label className="text-sm font-medium">فیلتر وضعیت</label>
        <select value={status} onChange={(e) => { setStatus(e.target.value as Status | ""); setPage(1); }} className="h-10 w-full rounded-lg border bg-background px-3 text-sm">
          <option value="">همه دیدگاه‌ها</option>
          <option value="PENDING">در انتظار تأیید</option>
          <option value="APPROVED">تأییدشده</option>
          <option value="REJECTED">ردشده</option>
        </select>
      </div>

      <section className="space-y-3">
        {loading ? <p className="rounded-xl border p-10 text-center text-sm">در حال دریافت دیدگاه‌ها...</p> :
          !data?.items.length ? <p className="rounded-xl border p-10 text-center text-sm text-muted-foreground">دیدگاهی برای نمایش وجود ندارد.</p> :
          data.items.map((item) => (
            <article key={item.id} className="space-y-3 rounded-xl border bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{item.name || item.user?.name || "کاربر"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.email || item.user?.email || "—"} · {new Date(item.createdAt).toLocaleDateString("fa-IR")}</p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs">{labels[item.status]}</span>
              </div>
              <p className="text-sm leading-7">{item.content}</p>
              <p className="text-xs text-muted-foreground">مقاله: {item.post.title}</p>
              <div className="flex flex-wrap gap-2">
                {(["APPROVED", "PENDING", "REJECTED"] as Status[]).filter((value) => value !== item.status).map((value) => (
                  <button key={value} onClick={() => void update(item.id, value)} className="rounded-md border px-3 py-1.5 text-xs">{labels[value]}</button>
                ))}
                <button onClick={() => setPendingDeleteId(item.id)} className="rounded-md border border-destructive/30 px-3 py-1.5 text-xs text-destructive">حذف</button>
              </div>
            </article>
          ))}
      </section>

      {data && <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">صفحه {page} از {totalPages} · {data.pagination.totalItems} دیدگاه</span>
        <div className="flex gap-2">
          <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">قبلی</button>
          <button disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">بعدی</button>
        </div>
      </div>}
      {pendingDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="delete-comment-title" className="w-full max-w-md space-y-5 rounded-xl border bg-background p-6 shadow-xl">
            <div className="space-y-2">
              <h2 id="delete-comment-title" className="text-lg font-semibold">حذف دیدگاه</h2>
              <p className="text-sm leading-7 text-muted-foreground">آیا از حذف این دیدگاه اطمینان دارید؟ این عملیات قابل بازگشت نیست.</p>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPendingDeleteId(null)} className="rounded-lg border px-4 py-2 text-sm">انصراف</button>
              <button onClick={() => void remove()} className="rounded-lg bg-destructive px-4 py-2 text-sm text-destructive-foreground">حذف دیدگاه</button>
            </div>
          </section>
        </div>
      )}    </div>
  );
}