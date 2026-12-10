"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import {
  useDeleteProductImage,
  useProductImages,
  useReorderProductImages,
  useUpdateProductImage,
  useUploadProductImage,
} from "../../hooks/use-product-images";

type Props = {
  productId: string;
};

export function ProductImageManager({ productId }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [alt, setAlt] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingAlt, setEditingAlt] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const imagesQuery = useProductImages(productId);
  const upload = useUploadProductImage(productId);
  const update = useUpdateProductImage(productId);
  const reorder = useReorderProductImages(productId);
  const remove = useDeleteProductImage(productId);

  const images = imagesQuery.data ?? [];
  const busy = upload.isPending || update.isPending || reorder.isPending || remove.isPending;

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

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
      await upload.mutateAsync({ file, alt });
      toast.success("تصویر با موفقیت اضافه شد.");
      setAlt("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "آپلود تصویر ناموفق بود.",
      );
    } finally {
      event.target.value = "";
    }
  }

  async function setPrimary(imageId: string) {
    try {
      await update.mutateAsync({
        imageId,
        input: { isPrimary: true },
      });
      toast.success("تصویر اصلی تغییر کرد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "عملیات ناموفق بود.");
    }
  }

  async function saveAlt(imageId: string) {
    try {
      await update.mutateAsync({
        imageId,
        input: { alt: editingAlt.trim() || null },
      });
      setEditingId(null);
      toast.success("متن جایگزین ذخیره شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "عملیات ناموفق بود.");
    }
  }

  async function moveImage(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= images.length) return;

    try {
      await reorder.mutateAsync({
        imageId: images[index].id,
        targetImageId: images[targetIndex].id,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Reordering images failed.",
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    try {
      await remove.mutateAsync(deleteTarget);
      setDeleteTarget(null);
      toast.success("تصویر حذف شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف تصویر ناموفق بود.");
    }
  }

  return (
    <section className="space-y-4 rounded-lg border p-4" dir="rtl">
      <div>
        <h3 className="font-semibold">تصاویر محصول</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          JPEG، PNG، WebP و AVIF؛ حداکثر ۵ مگابایت
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={alt}
          onChange={(event) => setAlt(event.target.value)}
          maxLength={255}
          placeholder="متن جایگزین تصویر (اختیاری)"
          className="h-10 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm"
        />

        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground disabled:opacity-50"
        >
          {upload.isPending ? "در حال آپلود..." : "انتخاب تصویر"}
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {imagesQuery.isLoading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          در حال دریافت تصاویر...
        </p>
      ) : imagesQuery.isError ? (
        <div className="flex justify-between rounded-md bg-destructive/10 p-3 text-sm">
          <span>دریافت تصاویر ناموفق بود.</span>
          <button type="button" onClick={() => void imagesQuery.refetch()}>
            تلاش مجدد
          </button>
        </div>
      ) : images.length === 0 ? (
        <p className="rounded-md border border-dashed py-8 text-center text-sm text-muted-foreground">
          هنوز تصویری برای این محصول ثبت نشده است.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <article key={image.id} className="overflow-hidden rounded-lg border">
              <div className="relative aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.thumbnailUrl || image.url}
                  alt={image.alt || "تصویر محصول"}
                  className="h-full w-full object-contain"
                />

                {image.isPrimary && (
                  <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">
                    تصویر اصلی
                  </span>
                )}
              </div>

              <div className="space-y-3 p-3">
                {editingId === image.id ? (
                  <div className="space-y-2">
                    <input
                      value={editingAlt}
                      onChange={(event) => setEditingAlt(event.target.value)}
                      maxLength={255}
                      className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                      placeholder="متن جایگزین"
                    />

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void saveAlt(image.id)}
                        className="rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground"
                      >
                        ذخیره
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md border px-3 py-1.5 text-xs"
                      >
                        انصراف
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="truncate text-xs text-muted-foreground">
                    {image.alt || "بدون متن جایگزین"}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {!image.isPrimary && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void setPrimary(image.id)}
                      className="rounded-md border px-2 py-1.5 text-xs"
                    >
                      تصویر اصلی
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEditingId(image.id);
                      setEditingAlt(image.alt ?? "");
                    }}
                    className="rounded-md border px-2 py-1.5 text-xs"
                  >
                    ویرایش Alt
                  </button>

                  <button
                    type="button"
                    disabled={busy || index === 0}
                    onClick={() => void moveImage(index, -1)}
                    className="rounded-md border px-2 py-1.5 text-xs disabled:opacity-40"
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    disabled={busy || index === images.length - 1}
                    onClick={() => void moveImage(index, 1)}
                    className="rounded-md border px-2 py-1.5 text-xs disabled:opacity-40"
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleteTarget(image.id)}
                    className="rounded-md border border-destructive/40 px-2 py-1.5 text-xs text-destructive"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-sm space-y-4 rounded-xl bg-background p-5 shadow-xl"
          >
            <h4 className="font-semibold">حذف تصویر</h4>
            <p className="text-sm text-muted-foreground">
              تصویر و فایل ذخیره‌شده آن در ImageKit حذف شوند؟
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border px-4 py-2 text-sm"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => void confirmDelete()}
                className="rounded-md bg-destructive px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                {remove.isPending ? "در حال حذف..." : "حذف تصویر"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}