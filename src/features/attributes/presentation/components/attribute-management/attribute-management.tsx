"use client";

import { useMemo, useState, type FormEvent } from "react";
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
  useAttributes,
  useCreateAttribute,
  useDeleteAttribute,
  useUpdateAttribute,
  type Attribute,
  type AttributeInput,
} from "../../hooks/use-attributes";
import {
  useCategories,
  type Category,
} from "@/features/categories/presentation/hooks/use-categories";
import { AttributeValuesDialog } from "./attribute-values-dialog";

type AttributeForm = {
  name: string;
  slug: string;
  categoryIds: string[];
};

const emptyForm: AttributeForm = {
  name: "",
  slug: "",
  categoryIds: [],
};

function getErrorMessage(error: unknown) {
  const message =
    error instanceof Error ? error.message : "عملیات با مشکل مواجه شد.";

  const messages: Record<string, string> = {
    "An attribute with this slug already exists.":
      "این اسلاگ قبلاً برای ویژگی دیگری ثبت شده است.",
    "One or more categories were not found.":
      "یک یا چند دسته‌بندی انتخاب‌شده معتبر نیستند.",
    "Cannot delete an attribute that is used by product variants.":
      "این ویژگی در تنوع محصولات استفاده شده و قابل حذف نیست.",
  };

  return messages[message] ?? message;
}

function sortCategories(categories: Category[]) {
  return [...categories].sort(
    (a, b) => a.name.localeCompare(b.name, "fa"),
  );
}

export function AttributeManagement() {
  const {
    data: attributes = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAttributes();

  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useCategories();

  const createAttribute = useCreateAttribute();
  const updateAttribute = useUpdateAttribute();
  const deleteAttribute = useDeleteAttribute();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] =
    useState<Attribute | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Attribute | null>(null);
  const [valuesTarget, setValuesTarget] = useState<Attribute | null>(null);
  const [valuesDialogOpen, setValuesDialogOpen] = useState(false);
  const [form, setForm] = useState<AttributeForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");

  const isSaving = createAttribute.isPending || updateAttribute.isPending;

  const activeCategories = useMemo(
    () => sortCategories(categories.filter((category) => category.isActive)),
    [categories],
  );

  const filteredAttributes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    if (!query) return attributes;

    return attributes.filter(
      (attribute) =>
        attribute.name.toLocaleLowerCase().includes(query) ||
        attribute.slug.toLocaleLowerCase().includes(query),
    );
  }, [attributes, search]);

  function openCreate() {
    setEditingAttribute(null);
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  }

  function openEdit(attribute: Attribute) {
    setEditingAttribute(attribute);
    setForm({
      name: attribute.name,
      slug: attribute.slug,
      categoryIds: [...attribute.categoryIds],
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const name = form.name.trim();
    const slug = form.slug.trim();

    if (name.length < 2 || name.length > 100) {
      setFormError("نام ویژگی باید بین ۲ تا ۱۰۰ نویسه باشد.");
      return;
    }

    if (slug.length < 2 || slug.length > 120) {
      setFormError("اسلاگ باید بین ۲ تا ۱۲۰ نویسه باشد.");
      return;
    }

    if (form.categoryIds.length === 0) {
      setFormError("حداقل یک دسته‌بندی برای این ویژگی انتخاب کنید.");
      return;
    }

    const input: AttributeInput = {
      name,
      slug,
      categoryIds: form.categoryIds,
    };

    try {
      if (editingAttribute) {
        await updateAttribute.mutateAsync({
          id: editingAttribute.id,
          input,
        });
        toast.success("ویژگی با موفقیت ویرایش شد.");
      } else {
        await createAttribute.mutateAsync(input);
        toast.success("ویژگی جدید ایجاد شد.");
      }

      setDialogOpen(false);
      setEditingAttribute(null);
      setForm(emptyForm);
    } catch (caughtError) {
      setFormError(getErrorMessage(caughtError));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await deleteAttribute.mutateAsync(deleteTarget.id);
      toast.success("ویژگی حذف شد.");
      setDeleteTarget(null);
    } catch (caughtError) {
      toast.error(getErrorMessage(caughtError));
    }
  }

  function openValues(attribute: Attribute) {
    setValuesTarget(attribute);
    setValuesDialogOpen(true);
  }

  function getCategoryNames(categoryIds: string[]) {
    return categoryIds
      .map((id) => categories.find((category) => category.id === id)?.name)
      .filter((name): name is string => Boolean(name));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">مدیریت ویژگی‌ها</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            تعریف ویژگی‌های اختصاصی دسته‌بندی‌ها و مقادیر قابل انتخاب محصولات
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
        >
          افزودن ویژگی
        </button>
      </div>

      <div className="rounded-xl border bg-background">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div>
            <h2 className="font-semibold">فهرست ویژگی‌ها</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              هر ویژگی می‌تواند به چند دسته‌بندی متصل باشد.
            </p>
          </div>

          <span className="text-xs text-muted-foreground">
            {attributes.length} ویژگی
          </span>
        </div>

        <div className="border-b p-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجوی نام یا اسلاگ ویژگی..."
            className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm sm:max-w-sm"
          />
        </div>

        {isLoading ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            در حال دریافت ویژگی‌ها...
          </p>
        ) : isError ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm text-destructive">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-sm underline"
            >
              تلاش مجدد
            </button>
          </div>
        ) : filteredAttributes.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium">
              {attributes.length === 0
                ? "هنوز ویژگی‌ای ایجاد نشده است."
                : "ویژگی‌ای با این عبارت پیدا نشد."}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {attributes.length === 0
                ? "برای شروع، ویژگی‌های موردنیاز دسته‌بندی‌های فروشگاه را ایجاد کنید."
                : "عبارت جست‌وجو را تغییر دهید."}
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredAttributes.map((attribute) => {
              const categoryNames = getCategoryNames(attribute.categoryIds);

              return (
                <div
                  key={attribute.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">{attribute.name}</h3>
                      <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                        {attribute.values.length} مقدار
                      </span>
                    </div>

                    <p
                      dir="ltr"
                      className="text-right text-xs text-muted-foreground"
                    >
                      {attribute.slug}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {categoryNames.length > 0 ? (
                        categoryNames.map((name) => (
                          <span
                            key={name}
                            className="rounded-md border px-2 py-1 text-xs text-muted-foreground"
                          >
                            {name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          دسته‌بندی فعالی برای نمایش وجود ندارد.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3 text-sm">
                    <button
                      type="button"
                      onClick={() => openValues(attribute)}
                      className="text-primary hover:underline"
                    >
                      مدیریت مقادیر
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(attribute)}
                      className="text-primary hover:underline"
                    >
                      ویرایش
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(attribute)}
                      className="text-destructive hover:underline"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {dialogOpen && (
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!open && !isSaving) {
              setDialogOpen(false);
              setEditingAttribute(null);
              setForm(emptyForm);
              setFormError("");
            }
          }}
        >
          <DialogContent
            dir="rtl"
            className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
          >
            <DialogHeader className="text-right">
              <DialogTitle>
                {editingAttribute ? "ویرایش ویژگی" : "ایجاد ویژگی جدید"}
              </DialogTitle>
              <DialogDescription>
                نام، اسلاگ و دسته‌بندی‌هایی را که از این ویژگی استفاده می‌کنند مشخص کنید.
              </DialogDescription>
            </DialogHeader>

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="attribute-name" className="text-sm font-medium">
                  نام ویژگی
                </label>
                <input
                  id="attribute-name"
                  value={form.name}
                  maxLength={100}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="مثلاً جنس بدنه"
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="attribute-slug" className="text-sm font-medium">
                  اسلاگ انگلیسی
                </label>
                <input
                  id="attribute-slug"
                  dir="ltr"
                  value={form.slug}
                  maxLength={120}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      slug: event.target.value,
                    }))
                  }
                  placeholder="مثلاً case-material"
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-left text-sm"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium">دسته‌بندی‌های مرتبط</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    این ویژگی فقط برای محصولات دسته‌های انتخاب‌شده در فرم واریانت نمایش داده می‌شود.
                  </p>
                </div>

                {categoriesLoading ? (
                  <p className="text-sm text-muted-foreground">
                    در حال دریافت دسته‌بندی‌ها...
                  </p>
                ) : activeCategories.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                    دسته‌بندی فعالی برای انتخاب وجود ندارد.
                  </p>
                ) : (
                  <div className="max-h-52 space-y-2 overflow-y-auto rounded-lg border p-3">
                    {activeCategories.map((category) => (
                      <label
                        key={category.id}
                        className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-sm hover:bg-muted"
                      >
                        <input
                          type="checkbox"
                          checked={form.categoryIds.includes(category.id)}
                          onChange={() => toggleCategory(category.id)}
                          className="size-4 accent-primary"
                        />
                        {category.name}
                      </label>
                    ))}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {form.categoryIds.length} دسته‌بندی انتخاب شده
                </p>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                >
                  {formError}
                </p>
              )}

              <DialogFooter className="flex-row justify-start border-t pt-4">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  disabled={isSaving}
                  className="rounded-lg border px-4 py-2.5 text-sm"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={isSaving || categoriesLoading}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  {isSaving ? "در حال ذخیره..." : "ذخیره ویژگی"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {deleteTarget && (
        <Dialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open && !deleteAttribute.isPending) {
              setDeleteTarget(null);
            }
          }}
        >
          <DialogContent dir="rtl" className="sm:max-w-md">
            <DialogHeader className="text-right">
              <DialogTitle>حذف ویژگی</DialogTitle>
              <DialogDescription>
                آیا از حذف ویژگی «{deleteTarget.name}» اطمینان دارید؟
                اگر این ویژگی در تنوع محصولات استفاده شده باشد، حذف آن انجام نمی‌شود.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="flex-row justify-start">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteAttribute.isPending}
                className="rounded-lg border px-4 py-2.5 text-sm"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteAttribute.isPending}
                className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deleteAttribute.isPending ? "در حال حذف..." : "تأیید حذف"}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <AttributeValuesDialog
        attribute={valuesTarget}
        open={valuesDialogOpen}
        onOpenChange={(open) => {
          setValuesDialogOpen(open);
          if (!open) setValuesTarget(null);
        }}
      />
    </div>
  );
}