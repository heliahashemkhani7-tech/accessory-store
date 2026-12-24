"use client";

import { useState, type FormEvent } from "react";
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
  useCreateAttributeValue,
  useDeleteAttributeValue,
  useUpdateAttributeValue,
  type Attribute,
  type AttributeValue,
} from "../../hooks/use-attributes";

type AttributeValuesDialogProps = {
  attribute: Attribute | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type ValueForm = {
  value: string;
  slug: string;
};

const emptyForm: ValueForm = {
  value: "",
  slug: "",
};

export function AttributeValuesDialog({
  attribute,
  open,
  onOpenChange,
}: AttributeValuesDialogProps) {
  const [form, setForm] = useState<ValueForm>(emptyForm);
  const [editingValue, setEditingValue] = useState<AttributeValue | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AttributeValue | null>(null);
  const [formError, setFormError] = useState("");

  const attributeId = attribute?.id ?? "";

  const createValue = useCreateAttributeValue(attributeId);
  const updateValue = useUpdateAttributeValue(attributeId);
  const deleteValue = useDeleteAttributeValue(attributeId);

  const isSaving = createValue.isPending || updateValue.isPending;

  function resetForm() {
    setForm(emptyForm);
    setEditingValue(null);
    setFormError("");
  }

  function openEdit(value: AttributeValue) {
    setEditingValue(value);
    setForm({
      value: value.value,
      slug: value.slug,
    });
    setFormError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const value = form.value.trim();
    const slug = form.slug.trim();

    if (value.length < 1 || value.length > 100) {
      setFormError("عنوان مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.");
      return;
    }

    if (slug.length < 1 || slug.length > 120) {
      setFormError("اسلاگ باید بین ۱ تا ۱۲۰ نویسه باشد.");
      return;
    }

    try {
      if (editingValue) {
        await updateValue.mutateAsync({
          valueId: editingValue.id,
          input: { value, slug },
        });
        toast.success("مقدار ویژگی ویرایش شد.");
      } else {
        await createValue.mutateAsync({ value, slug });
        toast.success("مقدار جدید اضافه شد.");
      }

      resetForm();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "ذخیره مقدار ویژگی با مشکل مواجه شد.",
      );
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await deleteValue.mutateAsync(deleteTarget.id);
      toast.success("مقدار ویژگی حذف شد.");
      setDeleteTarget(null);

      if (editingValue?.id === deleteTarget.id) {
        resetForm();
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "حذف مقدار ویژگی با مشکل مواجه شد.",
      );
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && (isSaving || deleteValue.isPending)) return;

    if (!nextOpen) {
      resetForm();
      setDeleteTarget(null);
    }

    onOpenChange(nextOpen);
  }

  if (!attribute) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          dir="rtl"
          className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
        >
          <DialogHeader className="text-right">
            <DialogTitle>مدیریت مقادیر ویژگی «{attribute.name}»</DialogTitle>
            <DialogDescription>
              مقادیری را تعریف کنید که هنگام ساخت تنوع محصولات قابل انتخاب باشند.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="attribute-value" className="text-sm font-medium">
                عنوان مقدار
              </label>
              <input
                id="attribute-value"
                value={form.value}
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    value: event.target.value,
                  }))
                }
                placeholder="مثلاً استیل، چرمی یا ضدآب"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="attribute-value-slug" className="text-sm font-medium">
                اسلاگ انگلیسی
              </label>
              <input
                id="attribute-value-slug"
                dir="ltr"
                value={form.slug}
                maxLength={120}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    slug: event.target.value,
                  }))
                }
                placeholder="مثلاً stainless-steel"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-left text-sm"
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              >
                {formError}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
              {editingValue && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isSaving}
                  className="rounded-lg border px-4 py-2.5 text-sm"
                >
                  انصراف از ویرایش
                </button>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {isSaving
                  ? "در حال ذخیره..."
                  : editingValue
                    ? "ذخیره تغییرات"
                    : "افزودن مقدار"}
              </button>
            </div>
          </form>

          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">مقادیر ثبت‌شده</h3>
              <span className="text-xs text-muted-foreground">
                {attribute.values.length} مقدار
              </span>
            </div>

            {attribute.values.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                هنوز مقداری برای این ویژگی ثبت نشده است.
              </p>
            ) : (
              <div className="divide-y rounded-lg border">
                {attribute.values.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.value}</p>
                      <p
                        dir="ltr"
                        className="mt-1 text-right text-xs text-muted-foreground"
                      >
                        {item.slug}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-sm">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="text-primary hover:underline"
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="text-destructive hover:underline"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {deleteTarget && (
        <Dialog
          open={Boolean(deleteTarget)}
          onOpenChange={(nextOpen) => {
            if (!nextOpen && !deleteValue.isPending) {
              setDeleteTarget(null);
            }
          }}
        >
          <DialogContent dir="rtl" className="sm:max-w-md">
            <DialogHeader className="text-right">
              <DialogTitle>حذف مقدار ویژگی</DialogTitle>
              <DialogDescription>
                آیا از حذف مقدار «{deleteTarget.value}» اطمینان دارید؟
                اگر این مقدار در تنوع محصولات استفاده شده باشد، حذف آن انجام نمی‌شود.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="flex-row justify-start">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteValue.isPending}
                className="rounded-lg border px-4 py-2.5 text-sm"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteValue.isPending}
                className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deleteValue.isPending ? "در حال حذف..." : "تأیید حذف"}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}