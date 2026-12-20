"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCategories } from "@/features/categories/presentation/hooks/use-categories";
import {
  useBrands,
  useCreateBrand,
  useDeactivateBrand,
  useUpdateBrand,
  useUploadBrandLogo,
  type Brand,
  type BrandInput,
} from "../../hooks/use-brands";

type BrandForm = {
  name: string;
  slug: string;
  description: string;
  website: string;
  logo: string;
  mediaId: string;
  categoryIds: string[];
  isActive: boolean;
};

const emptyForm: BrandForm = {
  name: "",
  slug: "",
  description: "",
  website: "",
  logo: "",
  mediaId: "",
  categoryIds: [],
  isActive: true,
};

function getErrorMessage(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : "خطایی هنگام ذخیره اطلاعات رخ داد.";

  const messages: Record<string, string> = {
    "A brand with this slug already exists.":
      "این نشانی قبلاً برای برند دیگری ثبت شده است.",
    "One or more categories were not found.":
      "یک یا چند دسته‌بندی انتخاب‌شده معتبر نیستند.",
    "Brand was not found.": "برند موردنظر پیدا نشد.",
  };

  return messages[message] ?? "عملیات با مشکل مواجه شد.";
}

export function BrandManagement() {
  const {
    data: brands = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useBrands();

  const { data: categories = [] } = useCategories();

  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deactivateBrand = useDeactivateBrand();
  const uploadLogo = useUploadBrandLogo();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<Brand | null>(null);
  const [form, setForm] = useState<BrandForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");

  const isSaving = createBrand.isPending || updateBrand.isPending;
  const isUploading = uploadLogo.isPending;

  const filteredBrands = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    if (!term) return brands;

    return brands.filter(
      (brand) =>
        brand.name.toLocaleLowerCase().includes(term) ||
        brand.slug.toLocaleLowerCase().includes(term),
    );
  }, [brands, search]);

  function openCreate() {
    setEditingBrand(null);
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  }

  function openEdit(brand: Brand) {
    setEditingBrand(brand);
    setForm({
      name: brand.name,
      slug: brand.slug,
      description: brand.description ?? "",
      website: brand.website ?? "",
      logo: brand.logo ?? "",
      mediaId: brand.mediaId ?? "",
      categoryIds: brand.categoryIds ?? [],
      isActive: brand.isActive,
    });
    setFormError("");
    setDialogOpen(true);
  }

  function toggleCategory(categoryId: string) {
    setForm((current) => ({
      ...current,
      categoryIds: current.categoryIds.includes(categoryId)
        ? current.categoryIds.filter((id) => id !== categoryId)
        : [...current.categoryIds, categoryId],
    }));
  }

  async function handleLogoUpload(file?: File) {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFormError("فرمت لوگو باید JPEG، PNG، WebP یا AVIF باشد.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("حجم لوگو نباید بیشتر از ۵ مگابایت باشد.");
      return;
    }

    setFormError("");

    try {
      const uploaded = await uploadLogo.mutateAsync({
        file,
        alt: form.name.trim() || file.name,
      });

      setForm((current) => ({
        ...current,
        logo: uploaded.url,
        mediaId: uploaded.mediaId,
      }));

      toast.success("لوگو با موفقیت بارگذاری شد.");
    } catch (caughtError) {
      setFormError(getErrorMessage(caughtError));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const name = form.name.trim();
    const slug = form.slug.trim();
    const description = form.description.trim();
    const website = form.website.trim();

    if (name.length < 2 || name.length > 100) {
      setFormError("نام برند باید بین ۲ تا ۱۰۰ نویسه باشد.");
      return;
    }

    if (slug.length < 2 || slug.length > 120) {
      setFormError("نشانی برند باید بین ۲ تا ۱۲۰ نویسه باشد.");
      return;
    }

    if (description.length > 1000) {
      setFormError("توضیحات نمی‌تواند بیشتر از ۱۰۰۰ نویسه باشد.");
      return;
    }

    if (website && !/^https?:\/\/.+/i.test(website)) {
      setFormError("آدرس وب‌سایت باید با http:// یا https:// شروع شود.");
      return;
    }

    if (Boolean(form.logo) !== Boolean(form.mediaId)) {
      setFormError("اطلاعات لوگو کامل نیست؛ لطفاً لوگو را دوباره بارگذاری کنید.");
      return;
    }

    const input: BrandInput = {
      name,
      slug,
      description: description || null,
      website: website || null,
      logo: form.logo || null,
      mediaId: form.mediaId || null,
      categoryIds: form.categoryIds,
      isActive: form.isActive,
    };

    try {
      if (editingBrand) {
        await updateBrand.mutateAsync({
          id: editingBrand.id,
          input,
        });
        toast.success("اطلاعات برند ویرایش شد.");
      } else {
        await createBrand.mutateAsync(input);
        toast.success("برند جدید ایجاد شد.");
      }

      setDialogOpen(false);
      setEditingBrand(null);
      setForm(emptyForm);
    } catch (caughtError) {
      setFormError(getErrorMessage(caughtError));
    }
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;

    try {
      await deactivateBrand.mutateAsync(deactivateTarget.id);
      toast.success("برند غیرفعال شد.");
      setDeactivateTarget(null);
    } catch (caughtError) {
      toast.error(getErrorMessage(caughtError));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">مدیریت برندها</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            ایجاد و مدیریت برندهای محصولات فروشگاه
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
        >
          افزودن برند
        </button>
      </div>

      <div className="rounded-xl border bg-background">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div>
            <h2 className="font-semibold">فهرست برندها</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              برندهای فعال و غیرفعال فروشگاه
            </p>
          </div>

          <span className="text-xs text-muted-foreground">
            {brands.length} برند
          </span>
        </div>

        <div className="border-b p-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجوی نام یا نشانی برند..."
            className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm sm:max-w-sm"
          />
        </div>

        {isLoading ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            در حال دریافت برندها...
          </p>
        ) : isError ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm text-destructive">
              {getErrorMessage(error)}
            </p>
            <button type="button" onClick={() => refetch()} className="text-sm underline">
              تلاش مجدد
            </button>
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium">
              {brands.length === 0
                ? "هنوز برندی ثبت نشده است."
                : "برندی با این مشخصات پیدا نشد."}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              برای شروع، اولین برند فروشگاه را ایجاد کنید.
            </p>
          </div>
        ) : (
          <div>
            {filteredBrands.map((brand) => (
              <div
                key={brand.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 last:border-b-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                    {brand.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="size-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-muted-foreground">بدون لوگو</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="font-medium">{brand.name}</p>
                    <p dir="ltr" className="mt-1 text-right text-xs text-muted-foreground">
                      {brand.slug}
                    </p>
                    <span
                      className={
                        brand.isActive
                          ? "mt-2 inline-block rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-700"
                          : "mt-2 inline-block rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                      }
                    >
                      {brand.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => openEdit(brand)}
                    className="text-primary hover:underline"
                  >
                    ویرایش
                  </button>

                  {brand.isActive && (
                    <button
                      type="button"
                      onClick={() => setDeactivateTarget(brand)}
                      className="text-destructive hover:underline"
                    >
                      غیرفعال‌سازی
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {dialogOpen && (
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!open && !isSaving && !isUploading) setDialogOpen(false);
          }}
        >
          <DialogContent
            dir="rtl"
            className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
          >
            <DialogHeader className="text-right">
              <DialogTitle>
                {editingBrand ? "ویرایش برند" : "ایجاد برند جدید"}
              </DialogTitle>
              <DialogDescription>
                اطلاعات برند را وارد یا ویرایش کنید.
              </DialogDescription>
            </DialogHeader>

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="brand-name" className="text-sm font-medium">
                  نام برند
                </label>
                <input
                  id="brand-name"
                  value={form.name}
                  maxLength={100}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                  placeholder="مثلاً GEMMA"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="brand-slug" className="text-sm font-medium">
                  نشانی انگلیسی (Slug)
                </label>
                <input
                  id="brand-slug"
                  dir="ltr"
                  value={form.slug}
                  maxLength={120}
                  onChange={(event) =>
                    setForm({ ...form, slug: event.target.value })
                  }
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-left text-sm"
                  placeholder="brand-name"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="brand-description" className="text-sm font-medium">
                  توضیحات
                </label>
                <textarea
                  id="brand-description"
                  value={form.description}
                  maxLength={1000}
                  rows={3}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className="w-full resize-y rounded-lg border bg-background px-3 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="brand-website" className="text-sm font-medium">
                  وب‌سایت
                </label>
                <input
                  id="brand-website"
                  dir="ltr"
                  type="url"
                  value={form.website}
                  onChange={(event) =>
                    setForm({ ...form, website: event.target.value })
                  }
                  placeholder="https://example.com"
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-left text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">لوگوی برند</label>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex size-20 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                    {form.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={form.logo}
                        alt={form.name || "لوگوی برند"}
                        className="size-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-muted-foreground">بدون لوگو</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      onChange={(event) =>
                        handleLogoUpload(event.target.files?.[0])
                      }
                    />

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
                    >
                      {isUploading ? "در حال بارگذاری..." : "انتخاب و بارگذاری لوگو"}
                    </button>

                    {form.logo && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, logo: "", mediaId: "" })
                        }
                        className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive"
                      >
                        حذف از فرم
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  فرمت‌های مجاز: JPEG، PNG، WebP و AVIF؛ حداکثر حجم ۵ مگابایت.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">دسته‌بندی‌های مرتبط</p>
                <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border p-3">
                  {categories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      دسته‌بندی‌ای برای انتخاب وجود ندارد.
                    </p>
                  ) : (
                    categories.map((category) => (
                      <label
                        key={category.id}
                        className="flex cursor-pointer items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={form.categoryIds.includes(category.id)}
                          onChange={() => toggleCategory(category.id)}
                          className="size-4 accent-primary"
                        />
                        {category.name}
                        {!category.isActive && (
                          <span className="text-xs text-muted-foreground">
                            (غیرفعال)
                          </span>
                        )}
                      </label>
                    ))
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
                  }
                  className="size-4 accent-primary"
                />
                برند فعال باشد
              </label>

              {formError && (
                <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  disabled={isSaving || isUploading}
                  className="rounded-lg border px-4 py-2.5 text-sm"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  {isSaving ? "در حال ذخیره..." : "ذخیره برند"}
                </button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {deactivateTarget && (
        <Dialog
          open={Boolean(deactivateTarget)}
          onOpenChange={(open) => {
            if (!open && !deactivateBrand.isPending) {
              setDeactivateTarget(null);
            }
          }}
        >
          <DialogContent dir="rtl" className="sm:max-w-md">
            <DialogHeader className="text-right">
              <DialogTitle>غیرفعال‌سازی برند</DialogTitle>
              <DialogDescription>
                آیا از غیرفعال‌سازی «{deactivateTarget.name}» اطمینان دارید؟
                این عملیات برند را حذف نمی‌کند.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="flex-row justify-start">
              <button
                type="button"
                onClick={() => setDeactivateTarget(null)}
                disabled={deactivateBrand.isPending}
                className="rounded-lg border px-4 py-2.5 text-sm"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleDeactivate}
                disabled={deactivateBrand.isPending}
                className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deactivateBrand.isPending
                  ? "در حال انجام..."
                  : "تأیید غیرفعال‌سازی"}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
