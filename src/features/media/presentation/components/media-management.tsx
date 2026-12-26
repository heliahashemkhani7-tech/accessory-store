"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDeleteMedia, useMedia, useUploadMedia, type MediaItem } from "../hooks/use-media";

const folders = [
  { value: "products", label: "محصولات" },
  { value: "banners", label: "بنرها" },
  { value: "content", label: "محتوا" },
  { value: "categories", label: "دسته‌بندی‌ها" },
  { value: "brands", label: "برندها" },
];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} بایت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} مگابایت`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(value));
}

export function MediaManagement() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("content");
  const [alt, setAlt] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);

  const mediaQuery = useMedia(search.trim());
  const upload = useUploadMedia();
  const remove = useDeleteMedia();

  const items = mediaQuery.data ?? [];
  const busy = upload.isPending || remove.isPending;

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];

    if (!allowed.includes(file.type)) {
      toast.error("فرمت تصویر معتبر نیست.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    try {
      await upload.mutateAsync({ file, folder, alt: alt.trim() });
      toast.success("تصویر با موفقیت بارگذاری شد.");
      setAlt("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "آپلود تصویر ناموفق بود.");
    } finally {
      event.target.value = "";
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("آدرس تصویر کپی شد.");
    } catch {
      toast.error("کپی آدرس تصویر ناموفق بود.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    try {
      await remove.mutateAsync(deleteTarget.storageKey);
      setDeleteTarget(null);
      toast.success("رسانه حذف شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف رسانه ناموفق بود.");
    }
  }

  return (
    <section className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-xl font-semibold">مدیریت رسانه‌ها</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          تصاویر بارگذاری‌شده فروشگاه را مشاهده و مدیریت کنید.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border bg-muted/10 p-4">
        <h2 className="font-medium">بارگذاری تصویر جدید</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="media-folder" className="text-sm font-medium">محل ذخیره</label>
            <select
              id="media-folder"
              value={folder}
              onChange={(event) => setFolder(event.target.value)}
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
            >
              {folders.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="media-alt" className="text-sm font-medium">متن جایگزین (اختیاری)</label>
            <input
              id="media-alt"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              maxLength={255}
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              placeholder="توضیح کوتاه تصویر"
            />
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={handleUpload}
        />

        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm text-primary-foreground disabled:opacity-50"
        >
          {upload.isPending ? "در حال بارگذاری..." : "انتخاب و بارگذاری تصویر"}
        </button>
        <p className="text-xs text-muted-foreground">JPEG، PNG، WebP و AVIF؛ حداکثر ۵ مگابایت</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جست‌وجو بر اساس نام فایل..."
          className="h-11 min-w-0 flex-1 rounded-lg border bg-background px-3 text-sm"
        />
        <span className="self-center text-sm text-muted-foreground">
          {items.length.toLocaleString("fa-IR")} رسانه
        </span>
      </div>

      {mediaQuery.isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">در حال دریافت رسانه‌ها...</p>
      ) : mediaQuery.isError ? (
        <div className="space-y-3 rounded-lg border border-destructive/30 p-5 text-center">
          <p className="text-sm text-destructive">دریافت رسانه‌ها ناموفق بود.</p>
          <button type="button" onClick={() => void mediaQuery.refetch()} className="text-sm underline">تلاش مجدد</button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed py-14 text-center text-sm text-muted-foreground">
          {search ? "رسانه‌ای با این نام پیدا نشد." : "هنوز تصویری بارگذاری نشده است."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <article key={item.id} className="min-w-0 overflow-hidden rounded-xl border bg-background">
              <a href={item.url} target="_blank" rel="noreferrer" className="block">
                <div className="aspect-square bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.alt || item.fileName}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
              </a>

              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-medium" title={item.fileName}>{item.fileName}</p>
                <p className="text-[11px] text-muted-foreground">{formatSize(item.size)}</p>
                <p className="text-[11px] text-muted-foreground">{formatDate(item.createdAt)}</p>

                <div className="flex flex-wrap gap-2 border-t pt-2">
                  <button
                    type="button"
                    onClick={() => void copyUrl(item.url)}
                    className="rounded-md border px-2 py-1.5 text-xs hover:bg-muted"
                  >
                    کپی لینک
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-md border border-destructive/40 px-2 py-1.5 text-xs text-destructive disabled:opacity-50"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !remove.isPending) setDeleteTarget(null); }}>
        <DialogContent dir="rtl" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>حذف رسانه</DialogTitle>
            <DialogDescription>
              آیا از حذف فایل «{deleteTarget?.fileName}» مطمئن هستید؟
              اگر تصویر در بخش دیگری از فروشگاه استفاده شده باشد، حذف آن انجام نمی‌شود.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              انصراف
            </button>
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => void confirmDelete()}
              className="rounded-lg bg-destructive px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {remove.isPending ? "در حال حذف..." : "حذف رسانه"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}