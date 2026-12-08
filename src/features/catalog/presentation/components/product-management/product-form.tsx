"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import {
  useCreateProduct,
  useProductById,
  useUpdateProduct,
  type ProductInput,
  type ProductStatus,
} from "../../hooks/use-products";
import { useProductFormData } from "../../hooks/use-product-form-data";
import { ProductImageManager } from "./product-image-manager";
import { VariantManagement } from "./variant-management";
import { attachProductImage, deleteUploadedMedia, uploadMediaFile, type UploadedMedia } from "../../hooks/use-product-images";

type PendingProductImage = {
  file: File;
  previewUrl: string;
  alt: string;
  uploaded: UploadedMedia | null;
  attached: boolean;
};

type ProductFormProps = {
  productId?: string;
  onClose: () => void;
};

const emptyForm: ProductInput = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  brandId: null,
  status: "DRAFT",
};

export function ProductForm({ productId, onClose }: ProductFormProps) {
  const isEditing = Boolean(productId);
  const [form, setForm] = useState<ProductInput>(emptyForm);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    slug?: string;
    categoryId?: string;
  }>({});
  const [createdProductId, setCreatedProductId] = useState<string>();
  const [pendingImages, setPendingImages] = useState<PendingProductImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef<string[]>([]);
  const imageProductId = productId;
  const productQuery = useProductById(productId);
  const formDataQuery = useProductFormData();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (!productQuery.data) return;

    setForm({
      name: productQuery.data.name,
      slug: productQuery.data.slug,
      description: productQuery.data.description ?? "",
      categoryId: productQuery.data.categoryId,
      brandId: productQuery.data.brandId,
      status: productQuery.data.status,
    });
  }, [productQuery.data]);

  const availableBrands =
    formDataQuery.data?.brands.filter(
      (brand) =>
        brand.isActive &&
        brand.categoryIds.includes(form.categoryId),
    ) ?? [];

  function updateField<K extends keyof ProductInput>(
    field: K,
    value: ProductInput[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSelectImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    const validImages: PendingProductImage[] = [];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        toast.error(`فرمت تصویر ${file.name} معتبر نیست.`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`حجم تصویر ${file.name} بیشتر از ۵ مگابایت است.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.push(previewUrl);
      validImages.push({ file, previewUrl, alt: "", uploaded: null, attached: false });
    }

    setPendingImages((current) => [...current, ...validImages]);

    if (event.target) event.target.value = "";
  }

  async function removePendingImage(previewUrl: string) {
    const image = pendingImages.find(
      (item) => item.previewUrl === previewUrl,
    );

    if (!image) return;

    if (image.uploaded && !image.attached) {
      try {
        await deleteUploadedMedia(image.uploaded.fileId);
      } catch {
        toast.error("حذف فایل از سرور ناموفق بود. دوباره تلاش کن.");
        return;
      }
    }

    URL.revokeObjectURL(previewUrl);
    previewUrls.current = previewUrls.current.filter(
      (url) => url !== previewUrl,
    );

    setPendingImages((current) =>
      current.filter((item) => item.previewUrl !== previewUrl),
    );
  }

  function updatePendingImageAlt(previewUrl: string, alt: string) {
    setPendingImages((current) =>
      current.map((image) =>
        image.previewUrl === previewUrl ? { ...image, alt } : image,
      ),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const normalizedName = form.name.trim();
    const normalizedSlug = form.slug.trim();
    const normalizedDescription = form.description?.trim() || null;

    if (!createdProductId) {
      const errors: {
        name?: string;
        slug?: string;
        categoryId?: string;
      } = {};

      if (!normalizedName) {
        errors.name = "این فیلد اجباری است.";
      } else if (normalizedName.length < 2) {
        errors.name = "نام محصول باید حداقل ۲ کاراکتر باشد.";
      }

      if (!normalizedSlug) {
        errors.slug = "این فیلد اجباری است.";
      } else if (normalizedSlug.length < 2) {
        errors.slug = "اسلاگ باید حداقل ۲ کاراکتر باشد.";
      }

      if (!form.categoryId) {
        errors.categoryId = "این فیلد اجباری است.";
      }

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }
    }

    const input: ProductInput = {
      name: normalizedName,
      slug: normalizedSlug,
      description: normalizedDescription,
      categoryId: form.categoryId,
      brandId: form.brandId || null,
      status: form.status,
    };

    setUploadingImages(true);

    try {
      if (productId) {
        await updateProduct.mutateAsync({
          id: productId,
          input,
        });

        toast.success("محصول با موفقیت ویرایش شد.");
        onClose();
        return;
      }

      // Step 1: Upload only images that have not been uploaded yet.
      let currentImages = [...pendingImages];

      for (let index = 0; index < currentImages.length; index++) {
        const image = currentImages[index];

        if (image.uploaded) continue;

        const uploaded = await uploadMediaFile(image.file, image.alt);

        currentImages[index] = {
          ...image,
          uploaded,
        };

        setPendingImages([...currentImages]);
      }

      // Step 2: Create the product only after all uploads succeed.
      let targetProductId = createdProductId;

      if (!targetProductId) {
        const createdProduct = await createProduct.mutateAsync(input);
        targetProductId = createdProduct.id;
        setCreatedProductId(targetProductId);
        toast.success("محصول ساخته شد؛ تصاویر در حال اتصال هستند.");
      }

      // Step 3: Attach only images that are not attached yet.
      for (let index = 0; index < currentImages.length; index++) {
        const image = currentImages[index];

        if (image.attached || !image.uploaded) continue;

        await attachProductImage(
          targetProductId,
          image.uploaded,
          image.alt,
        );

        currentImages[index] = {
          ...image,
          attached: true,
        };

        setPendingImages([...currentImages]);
      }

      toast.success("محصول و تمام تصاویر با موفقیت ذخیره شدند.");
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "ذخیره محصول یا تصاویر با خطا مواجه شد. می‌توانی دوباره تلاش کنی.",
      );
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleCancel() {
    if (uploadingImages) return;

    if (createdProductId && pendingImages.some((image) => !image.attached)) {
      toast.warning("ابتدا باید اتصال تمام تصاویر را تکمیل کنی.");
      return;
    }

    const unattachedFiles = pendingImages.filter(
      (image) => image.uploaded && !image.attached,
    );

    if (unattachedFiles.length > 0) {
      const results = await Promise.allSettled(
        unattachedFiles.map((image) =>
          deleteUploadedMedia(image.uploaded!.fileId),
        ),
      );

      const failedCleanup = results.filter(
        (result) => result.status === "rejected",
      ).length;
      const cleanedFileIds = new Set(
        unattachedFiles
          .filter((_, index) => results[index].status === "fulfilled")
          .map((image) => image.uploaded!.fileId),
      );

      if (cleanedFileIds.size > 0) {
        setPendingImages((current) =>
          current.map((image) =>
            image.uploaded && cleanedFileIds.has(image.uploaded.fileId)
              ? { ...image, uploaded: null }
              : image,
          ),
        );
      }

      if (failedCleanup > 0) {
        toast.warning(
          `پاک‌سازی ${failedCleanup} فایل موقت ناموفق بود. فایل‌های متصل‌شده حذف نمی‌شوند.`,
        );
        return;
      }
    }

    onClose();
  }
  const isSaving = createProduct.isPending || updateProduct.isPending || uploadingImages;
  const isLoading = formDataQuery.isLoading || (isEditing && productQuery.isLoading);
  const loadError = formDataQuery.isError || (isEditing && productQuery.isError);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) void handleCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="my-auto w-full max-w-4xl space-y-6 rounded-xl bg-background p-6 shadow-xl"
        dir="rtl"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="product-form-title" className="text-xl font-bold">
              {isEditing ? "ویرایش محصول" : "افزودن محصول جدید"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              اطلاعات اصلی محصول را وارد کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCancel()}
            disabled={isSaving}
            aria-label="بستن فرم"
            className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted"
          >
            ✕
          </button>
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            در حال دریافت اطلاعات...
          </p>
        ) : loadError ? (
          <div className="space-y-3 py-6 text-center">
            <p className="text-sm text-destructive">
              دریافت اطلاعات محصول یا اطلاعات فرم ناموفق بود.
            </p>
            <button
              type="button"
              onClick={() => {
                void formDataQuery.refetch();
                if (isEditing) void productQuery.refetch();
              }}
              className="rounded-md border px-4 py-2 text-sm"
            >
              تلاش مجدد
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            <fieldset disabled={Boolean(createdProductId)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="form-product-name" className="text-sm font-medium">
                  نام محصول *
                </label>
                <input
                  id="form-product-name"
                  minLength={2}
                  maxLength={150}
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  placeholder="مثلاً دستبند ظریف استیل"
                  aria-invalid={Boolean(fieldErrors.name)}
                />
                {fieldErrors.name && (
                  <p className="text-sm text-destructive">{fieldErrors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="form-product-slug" className="text-sm font-medium">
                  اسلاگ *
                </label>
                <input
                  id="form-product-slug"
                  minLength={2}
                  maxLength={180}
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) => updateField("slug", event.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-left text-sm"
                  placeholder="minimal-steel-bracelet"
                  aria-invalid={Boolean(fieldErrors.slug)}
                />
                {fieldErrors.slug && (
                  <p className="text-sm text-destructive">{fieldErrors.slug}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="form-product-description" className="text-sm font-medium">
                توضیحات
              </label>
              <textarea
                id="form-product-description"
                rows={4}
                value={form.description ?? ""}
                onChange={(event) => updateField("description", event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                placeholder="توضیحات محصول..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="form-product-category" className="text-sm font-medium">
                  دسته‌بندی *
                </label>
                <select
                  id="form-product-category"
                  value={form.categoryId}
                  onChange={(event) => {
                    updateField("categoryId", event.target.value);
                    updateField("brandId", null);
                  }}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  aria-invalid={Boolean(fieldErrors.categoryId)}
                >
                  <option value="">انتخاب دسته‌بندی</option>
                  {formDataQuery.data?.categories
                    .filter((category) => category.isActive)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </select>
                {fieldErrors.categoryId && (
                  <p className="text-sm text-destructive">{fieldErrors.categoryId}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="form-product-brand" className="text-sm font-medium">
                  برند
                </label>
                <select
                  id="form-product-brand"
                  value={form.brandId ?? ""}
                  disabled={!form.categoryId}
                  onChange={(event) =>
                    updateField("brandId", event.target.value || null)
                  }
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm disabled:opacity-50"
                >
                  <option value="">بدون برند</option>
                  {availableBrands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="form-product-status" className="text-sm font-medium">
                وضعیت محصول
              </label>
              <select
                id="form-product-status"
                value={form.status ?? "DRAFT"}
                onChange={(event) =>
                  updateField("status", event.target.value as ProductStatus)
                }
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="DRAFT">پیش‌نویس</option>
                <option value="ACTIVE">فعال</option>
                <option value="ARCHIVED">آرشیوشده</option>
              </select>
            </div>

            </fieldset>

            {!isEditing && (
              <section className="space-y-4 rounded-lg border p-4" dir="rtl">
                <div>
                  <h3 className="font-semibold">تصاویر محصول</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    تصاویر قبل از ایجاد محصول آپلود می‌شوند و سپس به محصول متصل خواهند شد.
                    فرمت‌های JPEG، PNG، WebP و AVIF؛ حداکثر ۵ مگابایت برای هر تصویر.
                  </p>
                </div>

                {!createdProductId && (
                  <>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      multiple
                      onChange={handleSelectImages}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImages}
                      onClick={() => imageInputRef.current?.click()}
                      className="rounded-md border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
                    >
                      انتخاب تصاویر
                    </button>
                  </>
                )}

                {pendingImages.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {pendingImages.map((image) => (
                      <article
                        key={image.previewUrl}
                        className="space-y-2 overflow-hidden rounded-lg border p-2"
                      >
                        <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
                          <Image
                            src={image.previewUrl}
                            alt={image.file.name}
                            fill
                            unoptimized
                            className="object-contain"
                          />
                        </div>

                        <p className="truncate text-xs text-muted-foreground">
                          {image.file.name}
                        </p>

                        <input
                          value={image.alt}
                          onChange={(event) =>
                            updatePendingImageAlt(image.previewUrl, event.target.value)
                          }
                          maxLength={255}
                          disabled={uploadingImages || Boolean(createdProductId)}
                          placeholder="متن جایگزین تصویر (اختیاری)"
                          className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                        />

                        <p className="text-xs text-muted-foreground">
                          {image.attached
                            ? "متصل‌شده به محصول"
                            : image.uploaded
                              ? "آپلود شده؛ در انتظار اتصال"
                              : "در انتظار آپلود"}
                        </p>

                        {!createdProductId && (
                          <button
                            type="button"
                            disabled={uploadingImages}
                            onClick={() => removePendingImage(image.previewUrl)}
                            className="text-xs text-destructive disabled:opacity-50"
                          >
                            حذف تصویر
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    هنوز تصویری انتخاب نکرده‌ای.
                  </p>
                )}
              </section>
            )}

            {isEditing && imageProductId && !isLoading && !loadError && (
              <ProductImageManager productId={imageProductId} />
            )}

            {isEditing &&
              productId &&
              productQuery.data &&
              formDataQuery.data && (
                <VariantManagement
                  productId={productId}
                  categoryId={productQuery.data.categoryId}
                  attributes={formDataQuery.data.attributes}
                />
              )}
            {formError && (
              <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleCancel()}
                className="rounded-md border px-4 py-2 text-sm disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={isSaving || isLoading}
                className="rounded-md bg-primary px-5 py-2 text-sm text-primary-foreground disabled:opacity-50"
              >
                {isSaving
                  ? "در حال ذخیره..."
                  : isEditing
                    ? "ذخیره تغییرات"
                    : createdProductId
                      ? "تلاش مجدد برای اتصال تصاویر"
                      : "ایجاد محصول"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
