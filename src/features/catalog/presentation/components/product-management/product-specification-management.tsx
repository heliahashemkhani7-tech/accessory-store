"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

import {
  useProductSpecifications,
  useReplaceProductSpecifications,
  type ProductSpecificationInput,
} from "../../hooks/use-product-specifications";

type Props = {
  productId: string;
};

type SpecificationFormItem = {
  name: string;
  value: string;
};

export function ProductSpecificationManagement({ productId }: Props) {
  const specificationsQuery = useProductSpecifications(productId);
  const replaceSpecifications = useReplaceProductSpecifications();

  const [items, setItems] = useState<SpecificationFormItem[]>([]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!specificationsQuery.data) return;

    setItems(
      specificationsQuery.data.map((item) => ({
        name: item.name,
        value: item.value,
      })),
    );
  }, [specificationsQuery.data]);

  const isSaving = replaceSpecifications.isPending;

  function addItem() {
    setItems((current) => [...current, { name: "", value: "" }]);
    setFormError("");
  }

  function updateItem(
    index: number,
    field: keyof SpecificationFormItem,
    value: string,
  ) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
    setFormError("");
  }

  function removeItem(index: number) {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setFormError("");
  }

  function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= items.length) return;

    setItems((current) => {
      const next = [...current];
      [next[index], next[targetIndex]] = [
        next[targetIndex],
        next[index],
      ];
      return next;
    });
  }

  async function handleSave() {
    setFormError("");

    const normalizedItems = items.map((item) => ({
      name: item.name.trim(),
      value: item.value.trim(),
    }));

    const hasIncompleteItem = normalizedItems.some(
      (item) => !item.name || !item.value,
    );

    if (hasIncompleteItem) {
      setFormError("نام و مقدار تمام مشخصات باید تکمیل شوند.");
      return;
    }

    const names = normalizedItems.map((item) => item.name.toLocaleLowerCase("fa"));

    if (new Set(names).size !== names.length) {
      setFormError("نام مشخصات نباید تکراری باشد.");
      return;
    }

    const specifications: ProductSpecificationInput[] =
      normalizedItems.map((item, index) => ({
        ...item,
        sortOrder: index,
      }));

    try {
      await replaceSpecifications.mutateAsync({
        productId,
        specifications,
      });

      toast.success("مشخصات ثابت محصول ذخیره شد.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ذخیره مشخصات محصول ناموفق بود.",
      );
    }
  }

  if (specificationsQuery.isLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        در حال دریافت مشخصات...
      </div>
    );
  }

  if (specificationsQuery.isError) {
    return (
      <div className="space-y-3 py-6 text-center">
        <p className="text-sm text-destructive">
          دریافت مشخصات محصول ناموفق بود.
        </p>
        <button
          type="button"
          onClick={() => void specificationsQuery.refetch()}
          className="rounded-lg border px-4 py-2 text-sm transition hover:bg-muted"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <section dir="rtl" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">مشخصات ثابت محصول</h3>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            مشخصاتی را وارد کنید که به کل محصول تعلق دارند و با انتخاب واریانت
            تغییر نمی‌کنند؛ مانند کشور سازنده، ابعاد یا سبک.
          </p>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-2 rounded-lg border border-primary/30 px-3 py-2 text-sm text-primary transition hover:bg-primary/5"
        >
          <Plus className="size-4" />
          افزودن مشخصه
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            هنوز مشخصه ثابتی برای این محصول ثبت نشده است.
          </p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 text-sm font-medium text-primary hover:underline"
          >
            افزودن اولین مشخصه
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <article
              key={index}
              className="rounded-xl border border-border/70 bg-background p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-muted-foreground">
                  مشخصه {index + 1}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0 || isSaving}
                    onClick={() => moveItem(index, -1)}
                    aria-label="انتقال به بالا"
                    className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-30"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === items.length - 1 || isSaving}
                    onClick={() => moveItem(index, 1)}
                    aria-label="انتقال به پایین"
                    className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-30"
                  >
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => removeItem(index)}
                    aria-label="حذف مشخصه"
                    className="rounded-md p-2 text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor={`specification-name-${index}`}
                    className="text-xs font-medium"
                  >
                    عنوان مشخصه
                  </label>
                  <input
                    id={`specification-name-${index}`}
                    value={item.name}
                    maxLength={100}
                    disabled={isSaving}
                    onChange={(event) =>
                      updateItem(index, "name", event.target.value)
                    }
                    placeholder="مثلاً کشور سازنده"
                    className="h-10 w-full rounded-lg border border-border/70 bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`specification-value-${index}`}
                    className="text-xs font-medium"
                  >
                    مقدار مشخصه
                  </label>
                  <input
                    id={`specification-value-${index}`}
                    value={item.value}
                    maxLength={1000}
                    disabled={isSaving}
                    onChange={(event) =>
                      updateItem(index, "value", event.target.value)
                    }
                    placeholder="مثلاً ایران"
                    className="h-10 w-full rounded-lg border border-border/70 bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {formError && (
        <p className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-xs text-muted-foreground">
          تعداد مشخصات: {items.length} از ۵۰
        </p>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={isSaving || items.length > 50}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isSaving ? "در حال ذخیره..." : "ذخیره مشخصات"}
        </button>
      </div>
    </section>
  );
}