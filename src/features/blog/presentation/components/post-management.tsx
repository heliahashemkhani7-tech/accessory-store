"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PostForm } from "./post-form";
import { useAdminPosts, useDeletePost, type BlogPost, type PostStatus } from "../hooks/use-blog";

const PAGE_SIZE = 10;

const labels: Record<PostStatus, string> = {
  DRAFT: "پیش‌نویس",
  PUBLISHED: "منتشرشده",
  ARCHIVED: "آرشیوشده",
};

const styles: Record<PostStatus, string> = {
  DRAFT: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-700",
};

export function PostManagement() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PostStatus | "">("");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string>();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<BlogPost | null>(null);

  const query = useAdminPosts({ page, limit: PAGE_SIZE, search: search.trim() || undefined, status });
  const deletePost = useDeletePost();
  const totalPages = Math.max(1, query.data?.pagination.totalPages ?? 1);

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deletePost.mutateAsync(deleting.id);
      toast.success("مقاله با موفقیت حذف شد.");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف مقاله با مشکل مواجه شد.");
    }
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت وبلاگ</h1>
          <p className="mt-2 text-sm text-muted-foreground">ایجاد، ویرایش و مدیریت مقالات وبلاگ GEMMA</p>
        </div>
        <button type="button" onClick={() => { setEditingId(undefined); setFormOpen(true); }} className="h-10 rounded-lg bg-primary px-4 text-sm text-primary-foreground">
          افزودن مقاله
        </button>
      </div>

      <section className="grid gap-3 rounded-xl border bg-background p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="blog-search" className="text-sm font-medium">جست‌وجوی مقاله</label>
          <input id="blog-search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="عنوان یا خلاصه مقاله..." className="h-10 w-full rounded-lg border bg-background px-3 text-sm" />
        </div>
        <div className="space-y-2">
          <label htmlFor="blog-filter-status" className="text-sm font-medium">وضعیت</label>
          <select id="blog-filter-status" value={status} onChange={(e) => { setStatus(e.target.value as PostStatus | ""); setPage(1); }} className="h-10 w-full rounded-lg border bg-background px-3 text-sm">
            <option value="">همه وضعیت‌ها</option>
            <option value="DRAFT">پیش‌نویس</option>
            <option value="PUBLISHED">منتشرشده</option>
            <option value="ARCHIVED">آرشیوشده</option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {query.isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">در حال دریافت مقالات...</div>
        ) : query.isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">{query.error instanceof Error ? query.error.message : "دریافت مقالات با مشکل مواجه شد."}</p>
            <button type="button" onClick={() => void query.refetch()} className="rounded-md border px-4 py-2 text-sm">تلاش مجدد</button>
          </div>
        ) : !query.data?.items.length ? (
          <div className="p-12 text-center text-sm text-muted-foreground">مقاله‌ای با این مشخصات پیدا نشد.</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">عنوان مقاله</th>
                    <th className="px-4 py-3 font-medium">اسلاگ</th>
                    <th className="px-4 py-3 font-medium">نویسنده</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">تاریخ ایجاد</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {query.data.items.map((post) => (
                    <tr key={post.id} className="hover:bg-muted/30">
                      <td className="max-w-64 px-4 py-4 font-medium">{post.title}</td>
                      <td dir="ltr" className="px-4 py-4 text-left text-muted-foreground">{post.slug}</td>
                      <td className="px-4 py-4">{post.author?.name || "—"}</td>
                      <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${styles[post.status]}`}>{labels[post.status]}</span></td>
                      <td className="px-4 py-4 text-muted-foreground">{new Date(post.createdAt).toLocaleDateString("fa-IR")}</td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <button type="button" onClick={() => { setEditingId(post.id); setFormOpen(true); }} className="rounded-md px-3 py-1.5 text-xs hover:bg-muted">ویرایش</button>
                        <button type="button" onClick={() => setDeleting(post)} className="rounded-md px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10">حذف</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t px-4 py-4 text-sm">
              <span className="text-muted-foreground">صفحه {page} از {totalPages} — {query.data.pagination.totalItems} مقاله</span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">قبلی</button>
                <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-md border px-3 py-2 disabled:opacity-40">بعدی</button>
              </div>
            </div>
          </>
        )}
      </section>

      {formOpen && <PostForm postId={editingId} onClose={() => { setFormOpen(false); setEditingId(undefined); }} />}

      {deleting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md space-y-5 rounded-xl bg-background p-6 shadow-xl">
            <div>
              <h2 className="text-lg font-semibold">حذف مقاله</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">آیا از حذف مقاله «{deleting.title}» اطمینان دارید؟ این عملیات قابل بازگشت نیست.</p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" disabled={deletePost.isPending} onClick={() => setDeleting(null)} className="rounded-md border px-4 py-2 text-sm">انصراف</button>
              <button type="button" disabled={deletePost.isPending} onClick={() => void confirmDelete()} className="rounded-md bg-destructive px-4 py-2 text-sm text-destructive-foreground disabled:opacity-50">{deletePost.isPending ? "در حال حذف..." : "حذف مقاله"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}