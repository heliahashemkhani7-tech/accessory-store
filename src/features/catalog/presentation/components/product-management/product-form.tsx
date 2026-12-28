"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  ImageIcon,
  Layers3,
  Loader2,
  Package,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
import { ProductSpecificationManagement } from "./product-specification-management";

type ProductFormProps = {
  productId?: string;
  onClose: () => void;
};


const PRODUCT_BADGE_OPTIONS = [
  { value: "NEW", label: "جدید" },
  { value: "BEST_SELLER", label: "پرفروش" },
  { value: "FEATURED", label: "ویژه" },
] as const;
const emptyForm: ProductInput = {
  name: "",
  slug: "",
  description: "",
  preparationMinDays: 1,
  preparationMaxDays: 2,
  categoryId: "",
  brandId: null,
  badges: [],
  status: "DRAFT",
};

const inputClass =
  "h-11 w-full rounded-lg border border-border/70 bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass = "text-sm font-medium text-foreground";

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
  const [imagesOpen, setImagesOpen] = useState(false);
  const [variantsOpen, setVariantsOpen] = useState(false);
  const [specificationsOpen, setSpecificationsOpen] = useState(false);

  const activeProductId = productId ?? createdProductId;

  const productQuery = useProductById(productId);
  const formDataQuery = useProductFormData();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  useEffect(() => {
    if (!productQuery.data) return;

    setForm({
      name: productQuery.data.name,
      slug: productQuery.data.slug,
      description: productQuery.data.description ?? "",
      preparationMinDays: productQuery.data.preparationMinDays,
      preparationMaxDays: productQuery.data.preparationMaxDays,
      categoryId: productQuery.data.categoryId,
      brandId: productQuery.data.brandId,
      badges: productQuery.data.badges ?? [],
      status: productQuery.data.status,
    });
  }, [productQuery.data]);

  const availableBrands =
    formDataQuery.data?.brands.filter(
      (brand) =>
        brand.isActive && brand.categoryIds.includes(form.categoryId),
    ) ?? [];

  function updateField<K extends keyof ProductInput>(
    field: K,
    value: ProductInput[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const normalizedName = form.name.trim();
    const normalizedSlug = form.slug.trim();
    const normalizedDescription = form.description?.trim() || null;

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

    if (
      form.preparationMinDays < 0 ||
      form.preparationMaxDays < 0 ||
      form.preparationMinDays > 90 ||
      form.preparationMaxDays > 90 ||
      form.preparationMinDays > form.preparationMaxDays
    ) {
      setFormError("بازه زمان آماده‌سازی معتبر نیست؛ حداقل باید کمتر یا مساوی حداکثر باشد.");
      return;
    }

    const input: ProductInput = {
      name: normalizedName,
      slug: normalizedSlug,
      description: normalizedDescription,
      preparationMinDays: form.preparationMinDays,
      preparationMaxDays: form.preparationMaxDays,
      categoryId: form.categoryId,
      brandId: form.brandId || null,
      badges: form.badges ?? [],
      status: form.status,
    };

    try {
      if (activeProductId) {
        await updateProduct.mutateAsync({
          id: activeProductId,
          input,
        });

        toast.success("محصول با موفقیت ویرایش شد.");
        onClose();
        return;
      }

      const createdProduct = await createProduct.mutateAsync(input);

      setCreatedProductId(createdProduct.id);
      toast.success(
        "محصول ایجاد شد. حالا می‌توانی تصاویر و واریانت‌ها را اضافه کنی.",
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "ذخیره محصول با مشکل مواجه شد.",
      );
    }
  }

  const isSaving = createProduct.isPending || updateProduct.isPending;
  const isLoading =
    formDataQuery.isLoading || (isEditing && productQuery.isLoading);
  const loadError =
    formDataQuery.isError || (isEditing && productQuery.isError);

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open && !isSaving) onClose();
        }}
      >
        <DialogContent
          dir="rtl"
          showCloseButton={false}
          className="flex max-h-[92vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
        >
          <DialogHeader className="shrink-0 border-b px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Package className="size-5" />
                </div>
                <div className="space-y-1">
                  <DialogTitle className="text-lg font-semibold">
                    {isEditing ? "ویرایش محصول" : "افزودن محصول جدید"}
                  </DialogTitle>
                  <DialogDescription>
                    اطلاعات اصلی محصول را وارد و مدیریت کنید.
                  </DialogDescription>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                aria-label="بستن فرم"
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <X className="size-5" />
              </button>
            </div>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {isLoading ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="size-6 animate-spin" />
                در حال دریافت اطلاعات...
              </div>
            ) : loadError ? (
              <div className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
                <p className="text-sm text-destructive">
                  دریافت اطلاعات محصول یا اطلاعات فرم ناموفق بود.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void formDataQuery.refetch();
                    if (isEditing) void productQuery.refetch();
                  }}
                  className="rounded-lg border px-4 py-2 text-sm transition hover:bg-muted"
                >
                  تلاش مجدد
                </button>
              </div>
            ) : (
              <form
                id="product-form"
                noValidate
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <section className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">اطلاعات پایه</h3>
                    <p className="text-xs text-muted-foreground">
                      نام، شناسه و توضیحات محصول
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="form-product-name" className={labelClass}>
                        نام محصول *
                      </label>
                      <input
                        id="form-product-name"
                        minLength={2}
                        maxLength={150}
                        value={form.name}
                        onChange={(event) =>
                          updateField("name", event.target.value)
                        }
                        className={inputClass}
                        placeholder="مثلاً دستبند ظریف استیل"
                        aria-invalid={Boolean(fieldErrors.name)}
                      />
                      {fieldErrors.name && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="form-product-slug" className={labelClass}>
                        اسلاگ *
                      </label>
                      <input
                        id="form-product-slug"
                        minLength={2}
                        maxLength={180}
                        dir="ltr"
                        value={form.slug}
                        onChange={(event) =>
                          updateField("slug", event.target.value)
                        }
                        className={`${inputClass} text-left`}
                        placeholder="minimal-steel-bracelet"
                        aria-invalid={Boolean(fieldErrors.slug)}
                      />
                      {fieldErrors.slug && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.slug}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="form-product-description"
                      className={labelClass}
                    >
                      توضیحات محصول
                    </label>
                    <textarea
                      id="form-product-description"
                      rows={4}
                      value={form.description ?? ""}
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      className="w-full resize-y rounded-lg border border-border/70 bg-background px-3 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                      placeholder="توضیحات و جزئیات محصول..."
                    />
                  </div>
                </section>

                <div className="border-t" />

                <section className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">
                      دسته‌بندی و برند
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      محل قرارگیری محصول در فروشگاه
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="form-product-category"
                        className={labelClass}
                      >
                        دسته‌بندی *
                      </label>
                      <select
                        id="form-product-category"
                        value={form.categoryId}
                        disabled={Boolean(activeProductId)}
                        onChange={(event) => {
                          updateField("categoryId", event.target.value);
                          updateField("brandId", null);
                        }}
                        className={inputClass}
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
                        <p className="text-xs text-destructive">
                          {fieldErrors.categoryId}
                        </p>
                      )}
                      {activeProductId && (
                        <p className="text-xs text-muted-foreground">
                          دسته‌بندی پس از ایجاد محصول قابل تغییر نیست.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="form-product-brand"
                        className={labelClass}
                      >
                        برند
                      </label>
                      <select
                        id="form-product-brand"
                        value={form.brandId ?? ""}
                        disabled={!form.categoryId}
                        onChange={(event) =>
                          updateField("brandId", event.target.value || null)
                        }
                        className={inputClass}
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
                </section>

                <div className="border-t" />

                <section className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">زمان آماده‌سازی محصول</h3>
                    <p className="text-xs text-muted-foreground">
                      مدت‌زمان موردنیاز برای آماده شدن محصول پیش از تحویل به شرکت ارسال
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="preparation-min-days" className={labelClass}>
                        حداقل زمان (روز)
                      </label>
                      <input
                        id="preparation-min-days"
                        type="number"
                        min={0}
                        max={90}
                        step={1}
                        value={form.preparationMinDays}
                        onChange={(event) => updateField("preparationMinDays", Number(event.target.value))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="preparation-max-days" className={labelClass}>
                        حداکثر زمان (روز)
                      </label>
                      <input
                        id="preparation-max-days"
                        type="number"
                        min={0}
                        max={90}
                        step={1}
                        value={form.preparationMaxDays}
                        onChange={(event) => updateField("preparationMaxDays", Number(event.target.value))}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">وضعیت انتشار</h3>
                    <p className="text-xs text-muted-foreground">
                      وضعیت نمایش محصول در فروشگاه
                    </p>
                  </div>

                  <select
                    id="form-product-status"
                    value={form.status ?? "DRAFT"}
                    onChange={(event) =>
                      updateField("status", event.target.value as ProductStatus)
                    }
                    className={inputClass}
                  >
                    <option value="DRAFT">پیش‌نویس</option>
                    <option value="ACTIVE">فعال</option>
                    <option value="ARCHIVED">آرشیوشده</option>
                  </select>
                </section>

                {activeProductId && (
                  <>
                    <div className="border-t" />

                    <section className="space-y-3">
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold">
                          مدیریت جزئیات محصول
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          برای مدیریت تصاویر یا واریانت‌ها، بخش موردنظر را باز
                          کنید.
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => setImagesOpen(true)}
                          className="group flex items-center gap-3 rounded-xl border border-border/70 p-4 text-right transition hover:border-primary/40 hover:bg-primary/[0.03]"
                        >
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition group-hover:bg-primary/10 group-hover:text-primary">
                            <ImageIcon className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold">
                              مدیریت تصاویر
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              افزودن، مرتب‌سازی و ویرایش تصاویر
                            </span>
                          </span>
                          <span className="text-muted-foreground">←</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSpecificationsOpen(true)}
                          className="group flex items-center gap-3 rounded-xl border border-border/70 p-4 text-right transition hover:border-primary/40 hover:bg-primary/[0.03]"
                        >
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition group-hover:bg-primary/10 group-hover:text-primary">
                            <Package className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold">
                              مشخصات ثابت محصول
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              ثبت ابعاد، جنس ثابت و سایر مشخصات
                            </span>
                          </span>
                          <span className="text-muted-foreground">←</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setVariantsOpen(true)}
                          className="group flex items-center gap-3 rounded-xl border border-border/70 p-4 text-right transition hover:border-primary/40 hover:bg-primary/[0.03]"
                        >
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition group-hover:bg-primary/10 group-hover:text-primary">
                            <Layers3 className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold">
                              مدیریت واریانت‌ها
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              تعریف تنوع، قیمت و موجودی
                            </span>
                          </span>
                          <span className="text-muted-foreground">←</span>
                        </button>
                      </div>
                    </section>
                  </>
                )}

                {formError && (
                  <p className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                    {formError}
                  </p>
                )}
                    <section className="space-y-3 rounded-xl border border-brand-line p-4">
        <div>
          <h3 className="text-sm font-semibold">برچسب‌های محصول</h3>
          <p className="mt-1 text-xs text-brand-muted">
            می‌توانید چند برچسب را هم‌زمان انتخاب کنید.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_BADGE_OPTIONS.map((badge) => {
            const selected = (form.badges ?? []).includes(badge.value);

            return (
              <button
                key={badge.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    badges: selected
                      ? (current.badges ?? []).filter((item) => item !== badge.value)
                      : [...(current.badges ?? []), badge.value],
                  }))
                }
                className={`rounded-full border px-4 py-2 text-xs transition-colors ${
                  selected
                    ? "border-brand-rose-gold bg-brand-rose-gold-soft text-brand-rose-gold"
                    : "border-brand-line text-brand-muted hover:border-brand-rose-gold"
                }`}
              >
                {badge.label}
              </button>
            );
          })}
        </div>
      </section>
</form>
            )}
          </div>

          {!isLoading && !loadError && (
            <div className="flex shrink-0 flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:justify-between">
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="rounded-lg border px-5 py-2.5 text-sm transition hover:bg-muted disabled:opacity-50"
              >
                {activeProductId ? "بستن" : "انصراف"}
              </button>

              <button
                type="submit"
                form="product-form"
                disabled={isSaving || isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving && <Loader2 className="size-4 animate-spin" />}
                {isSaving
                  ? "در حال ذخیره..."
                  : activeProductId
                    ? "ذخیره تغییرات"
                    : "ایجاد محصول"}
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {activeProductId && (
        <>
          <Dialog open={imagesOpen} onOpenChange={setImagesOpen}>
            <DialogContent
              dir="rtl"
              className="max-h-[90vh] overflow-y-auto sm:max-w-4xl"
            >
              <DialogHeader>
                <DialogTitle>مدیریت تصاویر محصول</DialogTitle>
                <DialogDescription>
                  تصاویر محصول را بارگذاری و مدیریت کنید.
                </DialogDescription>
              </DialogHeader>
              <ProductImageManager productId={activeProductId} />
            </DialogContent>
          </Dialog>

          <Dialog
            open={specificationsOpen}
            onOpenChange={setSpecificationsOpen}
          >
            <DialogContent
              dir="rtl"
              className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
            >
              <DialogHeader>
                <DialogTitle>مدیریت مشخصات ثابت محصول</DialogTitle>
                <DialogDescription>
                  مشخصاتی که بین تمام واریانت‌های این محصول یکسان هستند.
                </DialogDescription>
              </DialogHeader>
              <ProductSpecificationManagement productId={activeProductId} />
            </DialogContent>
          </Dialog>

          {formDataQuery.data && (
            <Dialog open={variantsOpen} onOpenChange={setVariantsOpen}>
              <DialogContent
                dir="rtl"
                className="max-h-[90vh] overflow-y-auto sm:max-w-5xl"
              >
                <DialogHeader>
                  <DialogTitle>مدیریت واریانت‌های محصول</DialogTitle>
                  <DialogDescription>
                    تنوع‌ها، قیمت‌ها و مشخصات محصول را مدیریت کنید.
                  </DialogDescription>
                </DialogHeader>
                <VariantManagement
                  productId={activeProductId}
                  categoryId={form.categoryId}
                  attributes={formDataQuery.data.attributes}
                />
              </DialogContent>
            </Dialog>
          )}
        </>
      )}
    </>
  );
}
