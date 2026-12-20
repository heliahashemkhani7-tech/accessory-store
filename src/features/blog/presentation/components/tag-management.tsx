"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAdminTags, type BlogTag } from "../hooks/use-blog";

type ApiResponse<T> = { success: boolean; data: T; message?: string };

async function send<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) throw new Error(result.message || "درخواست با مشکل مواجه شد.");
  return result.data;
}

export function TagManagement() {
  const query = useAdminTags();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editing, setEditing] = useState<BlogTag | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BlogTag | null>(null);

  async function save() {
    setBusy(true);
    try {
      if (editing) {
        await send(`/api/admin/blog/tags/${editing.id}`, "PATCH", { name, slug });
        toast.success("برچسب ویرایش شد.");
      } else {
        await send("/api/admin/blog/tags", "POST", { name, slug });
        toast.success("برچسب ایجاد شد.");
      }
      setName("");
      setSlug("");
      setEditing(null);
      await query.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ذخیره برچسب با مشکل مواجه شد.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!pendingDelete) return;

    try {
      await send(`/api/admin/blog/tags/${pendingDelete.id}`, "DELETE");
      toast.success("برچسب حذف شد.");
      setPendingDelete(null);
      await query.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف برچسب با مشکل مواجه شد.");
    }
  }

  function edit(tag: BlogTag) {
    setEditing(tag);
    setName(tag.name);
    setSlug(tag.slug);
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">مدیریت برچسب‌ها</h1>
        <p className="mt-2 text-sm text-muted-foreground">ایجاد و ویرایش برچسب‌های مقالات وبلاگ</p>
      </div>

      <section className="grid gap-3 rounded-xl border bg-background p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">نام برچسب</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border bg-background px-3 text-sm" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">اسلاگ انگلیسی یا فارسی</label>
          <input dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} className="h-10 w-full rounded-lg border bg-background px-3 text-sm" />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <button disabled={busy || name.trim().length < 2 || !slug.trim()} onClick={() => void save()} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
            {busy ? "در حال ذخیره..." : editing ? "ذخیره تغییرات" : "ایجاد برچسب"}
          </button>
          {editing && <button onClick={() => { setEditing(null); setName(""); setSlug(""); }} className="rounded-lg border px-4 py-2 text-sm">انصراف</button>}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {query.isLoading ? <p className="p-8 text-center text-sm">در حال دریافت برچسب‌ها...</p> :
          query.isError ? <p className="p-8 text-center text-sm text-destructive">دریافت برچسب‌ها با مشکل مواجه شد.</p> :
          !query.data?.length ? <p className="p-8 text-center text-sm text-muted-foreground">هنوز برچسبی ثبت نشده است.</p> :
          <div className="divide-y">
            {query.data.map((tag) => (
              <div key={tag.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{tag.name}</p>
                  <p dir="ltr" className="mt-1 text-left text-xs text-muted-foreground">{tag.slug}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => edit(tag)} className="rounded-md border px-3 py-1.5 text-xs">ویرایش</button>
                  <button onClick={() => setPendingDelete(tag)} className="rounded-md border border-destructive/30 px-3 py-1.5 text-xs text-destructive">حذف</button>
                </div>
              </div>
            ))}
          </div>}
      </section>
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="delete-tag-title" className="w-full max-w-md space-y-5 rounded-xl border bg-background p-6 shadow-xl">
            <div className="space-y-2">
              <h2 id="delete-tag-title" className="text-lg font-semibold">حذف برچسب</h2>
              <p className="text-sm leading-7 text-muted-foreground">آیا از حذف برچسب «{pendingDelete.name}» اطمینان دارید؟</p>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPendingDelete(null)} className="rounded-lg border px-4 py-2 text-sm">انصراف</button>
              <button onClick={() => void remove()} className="rounded-lg bg-destructive px-4 py-2 text-sm text-destructive-foreground">حذف برچسب</button>
            </div>
          </section>
        </div>
      )}    </div>
  );
}