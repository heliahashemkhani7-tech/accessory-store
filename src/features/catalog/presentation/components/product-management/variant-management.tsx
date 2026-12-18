"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { InventoryManagement } from "../../../../inventory/presentation/components/inventory-management";
import type { ProductAttribute } from "../../hooks/use-product-form-data";
import {
  useCreateProductVariant,
  useDeactivateProductVariant,
  useProductVariants,
  useUpdateProductVariant,
  type ProductVariant,
} from "../../hooks/use-product-variants";

type Props = {
  productId: string;
  categoryId: string;
  attributes: ProductAttribute[];
};

type VariantFormState = {
  sku: string;
  name: string;
  price: string;
  compareAtPrice: string;
  discountPrice: string;
  discountStartsAt: string;
  discountEndsAt: string;
  discountIsActive: boolean;
  isActive: boolean;
  attributeValues: Record<string, string>;
};

const emptyForm: VariantFormState = {
  sku: "",
  name: "",
  price: "",
  compareAtPrice: "",
  discountPrice: "",
  discountStartsAt: "",
  discountEndsAt: "",
  discountIsActive: false,
  isActive: true,
  attributeValues: {},
};

function toLocalDateTime(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (number: number) => String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIsoDate(value: string): Date | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatPrice(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function getVariantAttributeValues(variant: ProductVariant) {
  return Object.fromEntries(
    variant.attributes.map((attribute) => [
      attribute.attributeId,
      attribute.attributeValueId,
    ]),
  );
}

export function VariantManagement({
  productId,
  categoryId,
  attributes,
}: Props) {
  const variantsQuery = useProductVariants(productId);
  const createVariant = useCreateProductVariant();
  const updateVariant = useUpdateProductVariant();
  const deactivateVariant = useDeactivateProductVariant();

  const [form, setForm] = useState<VariantFormState>(emptyForm);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(
    null,
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [expandedVariantId, setExpandedVariantId] = useState<string | null>(null);
  const [inventoryVariantId, setInventoryVariantId] = useState<string | null>(null);

  const availableAttributes = attributes.filter((attribute) =>
    attribute.categoryIds.includes(categoryId),
  );

  const isSaving =
    createVariant.isPending ||
    updateVariant.isPending ||
    deactivateVariant.isPending;

  function updateField<K extends keyof VariantFormState>(
    field: K,
    value: VariantFormState[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  }

  function startCreate() {
    setEditingVariant(null);
    setForm(emptyForm);
    setFormError("");
    setIsFormOpen(true);
  }

  function startEdit(variant: ProductVariant) {
    setEditingVariant(variant);
    setForm({
      sku: variant.sku,
      name: variant.name ?? "",
      price: String(variant.price),
      compareAtPrice: variant.compareAtPrice?.toString() ?? "",
      discountPrice: variant.discountPrice?.toString() ?? "",
      discountStartsAt: toLocalDateTime(variant.discountStartsAt),
      discountEndsAt: toLocalDateTime(variant.discountEndsAt),
      discountIsActive: variant.discountIsActive,
      isActive: variant.isActive,
      attributeValues: getVariantAttributeValues(variant),
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSaving) return;

    setIsFormOpen(false);
    setEditingVariant(null);
    setForm(emptyForm);
    setFormError("");
  }

  async function handleSubmit() {
    setFormError("");

    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice
      ? Number(form.compareAtPrice)
      : null;
    const discountPrice = form.discountPrice
      ? Number(form.discountPrice)
      : null;

    if (!form.sku.trim()) {
      setFormError("واردکردن شناسه SKU الزامی است.");
      return;
    }

    if (!form.price || !Number.isInteger(price) || price <= 0) {
      setFormError("قیمت باید یک عدد صحیح و بزرگ‌تر از صفر باشد.");
      return;
    }

    if (
      compareAtPrice !== null &&
      (!Number.isInteger(compareAtPrice) || compareAtPrice <= 0)
    ) {
      setFormError("قیمت قبل از تخفیف معتبر نیست.");
      return;
    }

    if (compareAtPrice !== null && compareAtPrice < price) {
      setFormError("قیمت قبل از تخفیف نباید از قیمت فروش کمتر باشد.");
      return;
    }

    if (
      discountPrice !== null &&
      (!Number.isInteger(discountPrice) || discountPrice <= 0)
    ) {
      setFormError("قیمت تخفیفی معتبر نیست.");
      return;
    }

    if (discountPrice !== null && discountPrice >= price) {
      setFormError("قیمت تخفیفی باید کمتر از قیمت فروش باشد.");
      return;
    }

    if (
      form.discountIsActive &&
      (!discountPrice || !form.discountStartsAt || !form.discountEndsAt)
    ) {
      setFormError("برای فعال‌کردن تخفیف، قیمت و تاریخ شروع و پایان الزامی است.");
      return;
    }

    const discountStartsAt = toIsoDate(form.discountStartsAt);
    const discountEndsAt = toIsoDate(form.discountEndsAt);

    if (
      form.discountIsActive &&
      (!discountStartsAt || !discountEndsAt)
    ) {
      setFormError("تاریخ شروع یا پایان تخفیف معتبر نیست.");
      return;
    }

    if (
      discountStartsAt &&
      discountEndsAt &&
      discountEndsAt.getTime() <= discountStartsAt.getTime()
    ) {
      setFormError("تاریخ پایان تخفیف باید بعد از تاریخ شروع باشد.");
      return;
    }

    const attributeValueIds = Object.values(form.attributeValues).filter(
      Boolean,
    );

    const input = {
      sku: form.sku.trim(),
      name: form.name.trim() || null,
      price,
      compareAtPrice,
      discountPrice,
      discountStartsAt,
      discountEndsAt,
      discountIsActive: form.discountIsActive,
      isActive: form.isActive,
      attributeValueIds,
    };

    try {
      if (editingVariant) {
        await updateVariant.mutateAsync({
          productId,
          variantId: editingVariant.id,
          input,
        });

        toast.success("واریانت با موفقیت ویرایش شد.");
      } else {
        await createVariant.mutateAsync({
          productId,
          input,
        });

        toast.success("واریانت جدید با موفقیت ایجاد شد.");
      }

      closeForm();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "ذخیره واریانت ناموفق بود.",
      );
    }
  }

  async function handleDeactivate(variant: ProductVariant) {
    const confirmed = window.confirm(
      `آیا از غیرفعال‌کردن واریانت «${variant.sku}» اطمینان داری؟`,
    );

    if (!confirmed) return;

    try {
      await deactivateVariant.mutateAsync({
        productId,
        variantId: variant.id,
      });

      toast.success("واریانت غیرفعال شد.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "غیرفعال‌سازی ناموفق بود.",
      );
    }
  }

  return (
    <section className="space-y-4 rounded-xl border p-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">مدیریت تنوع‌های محصول</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            تعریف و مدیریت SKU، قیمت و ویژگی‌های هر واریانت
          </p>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          افزودن واریانت
        </button>
      </div>

      {variantsQuery.isLoading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          در حال دریافت واریانت‌ها...
        </p>
      ) : variantsQuery.isError ? (
        <div className="space-y-3 py-5 text-center">
          <p className="text-sm text-destructive">
            دریافت واریانت‌ها ناموفق بود.
          </p>
          <button
            type="button"
            onClick={() => void variantsQuery.refetch()}
            className="rounded-md border px-4 py-2 text-sm"
          >
            تلاش مجدد
          </button>
        </div>
      ) : !variantsQuery.data?.length ? (
        <p className="rounded-lg bg-muted/40 py-8 text-center text-sm text-muted-foreground">
          هنوز واریانتی برای این محصول ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {variantsQuery.data.map((variant) => (
            <article
              key={variant.id}
              className="space-y-3 rounded-lg border p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedVariantId((current) =>
                        current === variant.id ? null : variant.id,
                      )
                    }
                    aria-expanded={expandedVariantId === variant.id}
                    aria-label={
                      expandedVariantId === variant.id
                        ? "Collapse variant details"
                        : "Expand variant details"
                    }
                    className="relative grid h-6 w-8 shrink-0 self-center place-items-center rounded-md border text-base hover:bg-muted"
                  >
                    <ChevronDown className={`h-4 w-4 transition-transform duration-300 ease-in-out ${expandedVariantId === variant.id ? "rotate-180" : "rotate-0"}`} />
                  </button>

                  <div className="space-y-1">
                    <p className="font-medium">
                      {variant.name || variant.sku}
                    </p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      SKU: {variant.sku}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      variant.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {variant.isActive ? "فعال" : "غیرفعال"}
                  </span>

                  {variant.discountIsActive && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-800">
                      تخفیف مستقیم
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                  expandedVariantId === variant.id
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
                aria-hidden={expandedVariantId !== variant.id}
                inert={expandedVariantId !== variant.id}
              >
                <div className="min-h-0 overflow-hidden">
              <div className="grid gap-2 text-sm sm:grid-cols-2">
                <p>
                  قیمت: <strong>{formatPrice(variant.price)}</strong>
                </p>
                <p>
                  قیمت قبل از تخفیف:{" "}
                  <strong>
                    {variant.compareAtPrice
                      ? formatPrice(variant.compareAtPrice)
                      : "ثبت نشده"}
                  </strong>
                </p>
                <p>
                  قیمت تخفیفی:{" "}
                  <strong>
                    {variant.discountPrice
                      ? formatPrice(variant.discountPrice)
                      : "ثبت نشده"}
                  </strong>
                </p>
              </div>

              {variant.attributes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {variant.attributes.map((attribute) => (
                    <span
                      key={attribute.attributeValueId}
                      className="rounded-md bg-muted px-2.5 py-1 text-xs"
                    >
                      {attribute.attributeName}: {attribute.value}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex justify-start">
                <button
                  type="button"
                  onClick={() => setInventoryVariantId(variant.id)}
                  className="rounded-lg border px-4 py-2 text-sm transition hover:bg-muted"
                >
                  مدیریت موجودی
                </button>
              </div>

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => startEdit(variant)}
                  className="rounded-md border px-3 py-1.5 text-xs hover:bg-muted"
                >
                  ویرایش
                </button>

                {variant.isActive && (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleDeactivate(variant)}
                    className="rounded-md px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50"
                  >
                    غیرفعال‌کردن
                  </button>
                )}
              </div>
                </div>
              </div>            </article>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(inventoryVariantId)}
        onOpenChange={(open) => {
          if (!open) setInventoryVariantId(null);
        }}
      >
        <DialogContent
          dir="rtl"
          className="max-h-[90vh] overflow-y-auto sm:max-w-4xl"
        >
          <DialogHeader>
            <DialogTitle>مدیریت موجودی واریانت</DialogTitle>
            <DialogDescription>
              مشاهده موجودی، ثبت عملیات و بررسی تاریخچه تغییرات
            </DialogDescription>
          </DialogHeader>

          {inventoryVariantId && (
            <InventoryManagement variantId={inventoryVariantId} />
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          if (!open) closeForm();
        }}
      >
        <DialogContent
          dir="rtl"
          className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
        >
          <DialogHeader>
            <DialogTitle>
              {editingVariant ? "ویرایش واریانت" : "افزودن واریانت جدید"}
            </DialogTitle>
            <DialogDescription>
              اطلاعات، قیمت و ویژگی‌های این واریانت را وارد کنید.
            </DialogDescription>
          </DialogHeader>          <div
            className="space-y-4"
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                event.target instanceof HTMLInputElement
              ) {
                event.preventDefault();
                event.stopPropagation();
                void handleSubmit();
              }
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="variant-sku" className="text-sm font-medium">
                  شناسه SKU *
                </label>
                <input
                  id="variant-sku"
                  value={form.sku}
                  onChange={(event) => updateField("sku", event.target.value)}
                  maxLength={100}
                  dir="ltr"
                  className="h-10 w-full rounded-md border bg-background px-3 text-left text-sm"
                  placeholder="GEM-BRACELET-001"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="variant-name" className="text-sm font-medium">
                  نام واریانت
                </label>
                <input
                  id="variant-name"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  placeholder="مثلاً رنگ طلایی"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="variant-price" className="text-sm font-medium">
                  قیمت فروش (تومان) *
                </label>
                <input
                  id="variant-price"
                  type="number"
                  min="1"
                  step="1"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="variant-compare-price" className="text-sm font-medium">
                  قیمت قبل از تخفیف (تومان)
                </label>
                <input
                  id="variant-compare-price"
                  type="number"
                  min="1"
                  step="1"
                  value={form.compareAtPrice}
                  onChange={(event) =>
                    updateField("compareAtPrice", event.target.value)
                  }
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
            </div>

            {availableAttributes.length > 0 && (
              <div className="space-y-3 rounded-lg border bg-background p-3">
                <h5 className="text-sm font-medium">ویژگی‌های واریانت</h5>

                <div className="grid gap-3 sm:grid-cols-2">
                  {availableAttributes.map((attribute) => (
                    <div key={attribute.id} className="space-y-1.5">
                      <label
                        htmlFor={`variant-attribute-${attribute.id}`}
                        className="text-sm"
                      >
                        {attribute.name}
                      </label>
                      <select
                        id={`variant-attribute-${attribute.id}`}
                        value={form.attributeValues[attribute.id] ?? ""}
                        onChange={(event) =>
                          updateField("attributeValues", {
                            ...form.attributeValues,
                            [attribute.id]: event.target.value,
                          })
                        }
                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                      >
                        <option value="">انتخاب مقدار</option>
                        {attribute.values.map((value) => (
                          <option key={value.id} value={value.id}>
                            {value.value}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 rounded-lg border bg-background p-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.discountIsActive}
                  onChange={(event) =>
                    updateField("discountIsActive", event.target.checked)
                  }
                  className="size-4"
                />
                فعال‌سازی تخفیف مستقیم
              </label>

              {form.discountIsActive && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="variant-discount-price" className="text-sm">
                      قیمت تخفیفی (تومان) *
                    </label>
                    <input
                      id="variant-discount-price"
                      type="number"
                      min="1"
                      step="1"
                      value={form.discountPrice}
                      onChange={(event) =>
                        updateField("discountPrice", event.target.value)
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="variant-discount-start" className="text-sm">
                      شروع تخفیف *
                    </label>
                    <input
                      id="variant-discount-start"
                      type="datetime-local"
                      value={form.discountStartsAt}
                      onChange={(event) =>
                        updateField("discountStartsAt", event.target.value)
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="variant-discount-end" className="text-sm">
                      پایان تخفیف *
                    </label>
                    <input
                      id="variant-discount-end"
                      type="datetime-local"
                      value={form.discountEndsAt}
                      onChange={(event) =>
                        updateField("discountEndsAt", event.target.value)
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  updateField("isActive", event.target.checked)
                }
                className="size-4"
              />
              واریانت فعال باشد
            </label>

            {formError && (
              <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={closeForm}
                className="rounded-md border px-4 py-2 text-sm disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={isSaving}
                className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
              >
                {isSaving
                  ? "در حال ذخیره..."
                  : editingVariant
                    ? "ذخیره ویرایش"
                    : "ایجاد واریانت"}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}



