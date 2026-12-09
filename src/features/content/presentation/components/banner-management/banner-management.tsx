"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useBanners,
  useCreateBanner,
  useDeleteBanner,
  useDeleteMedia,
  useUpdateBanner,
  useUploadBannerImage,
  type Banner,
  type BannerInput,
} from "../../hooks/use-banners";

type FormState = {
  title: string;
  subtitle: string;
  image: string;
  mediaId: string | null;
  link: string;
  isActive: boolean;
  sortOrder: number;
  startsAt: string;
  endsAt: string;
};

type BannerFieldErrors = {
  image?: string;
  endsAt?: string;
};

const emptyForm: FormState = {
  title: "",
  subtitle: "",
  image: "",
  mediaId: null,
  link: "/products",
  isActive: true,
  sortOrder: 0,
  startsAt: "",
  endsAt: "",
};

function toLocalDateTime(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function toFormState(banner: Banner): FormState {
  return {
    title: banner.title ?? "",
    subtitle: banner.subtitle ?? "",
    image: banner.image,
    mediaId: banner.mediaId,
    link: banner.link ?? "",
    isActive: banner.isActive,
    sortOrder: banner.sortOrder,
    startsAt: toLocalDateTime(banner.startsAt),
    endsAt: toLocalDateTime(banner.endsAt),
  };
}

function toBannerInput(form: FormState): BannerInput {
  return {
    title: form.title.trim() || null,
    subtitle: form.subtitle.trim() || null,
    image: form.image,
    mediaId: form.mediaId,
    link: form.link.trim() || null,
    isActive: form.isActive,
    sortOrder: form.sortOrder,
    startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
    endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
  };
}

export function BannerManagement() {
  const { data: banners = [], isLoading, isError, error, refetch } = useBanners();
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const deleteBanner = useDeleteBanner();
  const deleteMedia = useDeleteMedia();
  const uploadImage = useUploadBannerImage();

  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<Banner | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<BannerFieldErrors>({});

  useEffect(() => {
    if (!previewUrl.startsWith("blob:")) return;

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const isSaving = createBanner.isPending || updateBanner.isPending;
  const isUploading = uploadImage.isPending;

  function openCreateDialog() {
    setSelectedBanner(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setPreviewUrl("");
    setFormError("");
    setFieldErrors({});
    setIsDialogOpen(true);
  }

  function openEditDialog(banner: Banner) {
    setSelectedBanner(banner);
    setForm(toFormState(banner));
    setSelectedFile(null);
    setPreviewUrl(banner.image);
    setFormError("");
    setFieldErrors({});
    setIsDialogOpen(true);
  }

  function closeDialog() {
    if (isSaving || isUploading) return;

    setIsDialogOpen(false);
    setSelectedFile(null);
    setPreviewUrl("");
    setFormError("");
    setFieldErrors({});
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl(form.image);
      event.target.value = "";
      setFormError("");
      setFieldErrors((current) => ({
        ...current,
        image: "فرمت تصویر باید JPEG، PNG، WebP یا AVIF باشد.",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSelectedFile(null);
      setPreviewUrl(form.image);
      event.target.value = "";
      setFormError("");
      setFieldErrors((current) => ({
        ...current,
        image: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد.",
      }));
      return;
    }

    setFormError("");
    setFieldErrors((current) => ({ ...current, image: undefined }));
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    if (!selectedFile && !form.image) {
      setFieldErrors({
        image: "لطفاً تصویر بنر را انتخاب کنید.",
      });
      return;
    }

    if (
      form.startsAt &&
      form.endsAt &&
      new Date(form.endsAt) < new Date(form.startsAt)
    ) {
      setFieldErrors({
        endsAt: "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.",
      });
      return;
    }

    let uploadedFileId: string | null = null;
    let uploadedMediaId: string | null = null;

    try {
      let imageUrl = form.image;

      if (selectedFile) {
        const uploaded = await uploadImage.mutateAsync(selectedFile);
        imageUrl = uploaded.url;
        uploadedMediaId = uploaded.mediaId;
        uploadedFileId = uploaded.fileId;
      }

      const input = toBannerInput({
        ...form,
        image: imageUrl,
        mediaId: uploadedMediaId ?? form.mediaId,
      });

      if (selectedBanner) {
        await updateBanner.mutateAsync({
          id: selectedBanner.id,
          input,
        });

        toast.success("بنر با موفقیت ویرایش شد.");
      } else {
        if (!input.mediaId) {
          throw new Error("A valid media ID is required to create a banner.");
        }

        await createBanner.mutateAsync({
          ...input,
          mediaId: input.mediaId,
        });

        toast.success("بنر با موفقیت ایجاد شد.");
      }

      // The uploaded file is now referenced by the saved banner.
      uploadedFileId = null;

      setIsDialogOpen(false);
      setSelectedFile(null);
      setPreviewUrl("");
    } catch (error) {
      if (uploadedFileId) {
        try {
          await deleteMedia.mutateAsync(uploadedFileId);
        } catch (cleanupError) {
          console.error(
            "Failed to clean up uploaded banner image:",
            cleanupError,
          );
        }
      }

      const message =
        error instanceof Error ? error.message : "خطا در ذخیره بنر";

      setFormError(message);
      toast.error(message);
    }
  }
  function handleDelete(banner: Banner) {
    setBannerToDelete(banner);
  }

  async function confirmDelete() {
    if (!bannerToDelete || deleteBanner.isPending) return;

    try {
      await deleteBanner.mutateAsync(bannerToDelete.id);
      toast.success("بنر با موفقیت حذف شد.");
      setBannerToDelete(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "خطا در حذف بنر";

      toast.error(message);
    }
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">مدیریت بنرها</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            بنرهای صفحه اصلی فروشگاه را مدیریت کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDialog}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          افزودن بنر جدید
        </button>
      </div>

      <div className="rounded-xl border bg-background">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            در حال دریافت بنرها...
          </p>
        ) : isError ? (
          <div className="space-y-3 p-8 text-center">
            <p className="text-sm text-destructive">
              {error instanceof Error ? error.message : "خطا در دریافت بنرها"}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-sm underline"
            >
              تلاش مجدد
            </button>
          </div>
        ) : banners.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium">هنوز بنری ثبت نشده است.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              برای شروع، اولین بنر فروشگاه را ایجاد کنید.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-right text-sm">
              <thead className="border-b bg-muted/40">
                <tr>
                  <th className="px-4 py-3 font-medium">تصویر</th>
                  <th className="px-4 py-3 font-medium">عنوان</th>
                  <th className="px-4 py-3 font-medium">ترتیب</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {banners.map((banner) => (
                  <tr key={banner.id}>
                    <td className="px-4 py-3">
                      {banner.image ? (
                        <Image
                          src={banner.image}
                          alt={banner.title || "تصویر بنر"}
                          width={112}
                          height={64}
                          unoptimized
                          className="h-16 w-28 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-28 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                          بدون تصویر
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {banner.title || "بدون عنوان"}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-xs text-muted-foreground">
                        {banner.subtitle || "بدون توضیحات"}
                      </p>
                    </td>

                    <td className="px-4 py-3">{banner.sortOrder}</td>

                    <td className="px-4 py-3">
                      <span
                        className={
                          banner.isActive
                            ? "rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-700"
                            : "rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                        }
                      >
                        {banner.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditDialog(banner)}
                          className="text-primary hover:underline"
                        >
                          ویرایش
                        </button>

                        <button
                          type="button"
                          disabled={deleteBanner.isPending}
                          onClick={() => handleDelete(banner)}
                          className="text-destructive hover:underline disabled:opacity-50"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="banner-dialog-title"
            className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border bg-background p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 id="banner-dialog-title" className="text-lg font-semibold">
                {selectedBanner ? "ویرایش بنر" : "افزودن بنر جدید"}
              </h2>

              <button
                type="button"
                onClick={closeDialog}
                disabled={isSaving || isUploading}
                className="text-muted-foreground hover:text-foreground"
              >
                بستن
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="banner-image" className="text-sm font-medium">
                  تصویر بنر *
                </label>

                <input
                  id="banner-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileChange}
                  aria-invalid={Boolean(fieldErrors.image)}
                  aria-describedby={fieldErrors.image ? "banner-image-error" : undefined}
                  className="block w-full rounded-lg border p-3 text-sm file:ml-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2"
                />

                {fieldErrors.image && (
                  <p id="banner-image-error" role="alert" className="text-sm text-destructive">
                    {fieldErrors.image}
                  </p>
                )}

                <p className="text-xs text-muted-foreground">
                  فرمت‌های مجاز: JPEG، PNG، WebP و AVIF؛ حداکثر ۵ مگابایت
                </p>

                {previewUrl && (
                  <div className="relative mt-3 overflow-hidden rounded-lg border">
                    <Image
                      src={previewUrl}
                      alt="پیش‌نمایش تصویر بنر"
                      width={1000}
                      height={400}
                      unoptimized
                      className="max-h-64 w-full object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="banner-title" className="text-sm font-medium">
                    عنوان
                  </label>
                  <input
                    id="banner-title"
                    value={form.title}
                    maxLength={120}
                    onChange={(event) =>
                      setForm({ ...form, title: event.target.value })
                    }
                    className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="banner-link" className="text-sm font-medium">
                    لینک مقصد
                  </label>
                  <input
                    id="banner-link"
                    value={form.link}
                    maxLength={2048}
                    onChange={(event) =>
                      setForm({ ...form, link: event.target.value })
                    }
                    placeholder="/products"
                    className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="banner-subtitle" className="text-sm font-medium">
                  توضیحات
                </label>
                <textarea
                  id="banner-subtitle"
                  value={form.subtitle}
                  maxLength={250}
                  rows={3}
                  onChange={(event) =>
                    setForm({ ...form, subtitle: event.target.value })
                  }
                  className="w-full resize-y rounded-lg border bg-background px-3 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="banner-order" className="text-sm font-medium">
                    ترتیب نمایش
                  </label>
                  <input
                    id="banner-order"
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        sortOrder: Math.max(0, Number(event.target.value)),
                      })
                    }
                    className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                  />
                </div>

                <label className="flex items-center gap-2 self-end pb-3 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) =>
                      setForm({ ...form, isActive: event.target.checked })
                    }
                    className="size-4 accent-primary"
                  />
                  بنر فعال باشد
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="banner-start" className="text-sm font-medium">
                    تاریخ شروع نمایش
                  </label>
                  <input
                    id="banner-start"
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(event) => {
                      setForm({ ...form, startsAt: event.target.value });
                      setFieldErrors((current) => ({
                        ...current,
                        endsAt: undefined,
                      }));
                    }}
                    className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="banner-end" className="text-sm font-medium">
                    تاریخ پایان نمایش
                  </label>
                  <input
                    id="banner-end"
                    type="datetime-local"
                    value={form.endsAt}
                    onChange={(event) => {
                      setForm({ ...form, endsAt: event.target.value });
                      setFieldErrors((current) => ({
                        ...current,
                        endsAt: undefined,
                      }));
                    }}
                    aria-invalid={Boolean(fieldErrors.endsAt)}
                    aria-describedby={fieldErrors.endsAt ? "banner-end-error" : undefined}
                    className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                  />
                  {fieldErrors.endsAt && (
                    <p id="banner-end-error" role="alert" className="text-sm text-destructive">
                      {fieldErrors.endsAt}
                    </p>
                  )}
                </div>
              </div>

              {formError && (
                <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={isSaving || isUploading}
                  className="rounded-lg border px-4 py-2.5 text-sm"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUploading
                    ? "در حال آپلود تصویر..."
                    : isSaving
                      ? "در حال ذخیره..."
                      : selectedBanner
                        ? "ذخیره تغییرات"
                        : "ثبت بنر"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Dialog
        open={Boolean(bannerToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteBanner.isPending) {
            setBannerToDelete(null);
          }
        }}
      >
        <DialogContent showCloseButton={false} dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle>حذف بنر</DialogTitle>
            <DialogDescription>
              آیا از حذف بنر
              {" "}
              «{bannerToDelete?.title || "بدون عنوان"}»
              {" "}
              مطمئن هستید؟ این عملیات قابل بازگشت نیست.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <button
              type="button"
              onClick={() => setBannerToDelete(null)}
              disabled={deleteBanner.isPending}
              className="rounded-lg border px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              انصراف
            </button>

            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleteBanner.isPending}
              className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-destructive-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleteBanner.isPending ? "در حال حذف..." : "بله، حذف شود"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
