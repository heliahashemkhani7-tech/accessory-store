"use client";

import { useEffect, useState, type FormEvent } from "react";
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
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const normalizedName = form.name.trim();
    const normalizedSlug = form.slug.trim();
    const normalizedDescription = form.description?.trim() || null;

    if (normalizedName.length < 2) {
      setFormError("نام محصول باید حداقل ۲ کاراکتر باشد.");
      return;
    }

    if (normalizedSlug.length < 2) {
      setFormError("اسلاگ محصول باید حداقل ۲ کاراکتر باشد.");
      return;
    }

    if (!form.categoryId) {
      setFormError("انتخاب دسته‌بندی الزامی است.");
      return;
    }

    const input: ProductInput = {
      name: normalizedName,
      slug: normalizedSlug,
      description: normalizedDescription,
      categoryId: form.categoryId,
      brandId: form.brandId || null,
      status: form.status,
    };

    try {
      if (productId) {
        await updateProduct.mutateAsync({
          id: productId,
          input,
        });
        toast.success("محصول با موفقیت ویرایش شد.");
      } else {
        await createProduct.mutateAsync(input);
        toast.success("محصول با موفقیت ایجاد شد.");
      }

      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "ذخیره محصول با خطا مواجه شد.",
      );
    }
  }

  const isSaving = createProduct.isPending || updateProduct.isPending;
  const isLoading = formDataQuery.isLoading || (isEditing && productQuery.isLoading);
  const loadError = formDataQuery.isError || (isEditing && productQuery.isError);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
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
            onClick={onClose}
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
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="form-product-name" className="text-sm font-medium">
                  نام محصول *
                </label>
                <input
                  id="form-product-name"
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  placeholder="مثلاً دستبند ظریف استیل"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="form-product-slug" className="text-sm font-medium">
                  اسلاگ *
                </label>
                <input
                  id="form-product-slug"
                  required
                  minLength={2}
                  maxLength={180}
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) => updateField("slug", event.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-left text-sm"
                  placeholder="minimal-steel-bracelet"
                />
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
                  required
                  value={form.categoryId}
                  onChange={(event) => {
                    updateField("categoryId", event.target.value);
                    updateField("brandId", null);
                  }}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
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

            {isEditing && productId && !isLoading && !loadError && (
              <ProductImageManager productId={productId} />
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
                onClick={onClose}
                className="rounded-md border px-4 py-2 text-sm"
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
                    : "ایجاد محصول"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}