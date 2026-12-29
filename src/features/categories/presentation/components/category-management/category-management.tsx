"use client";

import { CategorySizeGuideEditor } from "./category-size-guide-editor";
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
  useCategories,
  useCreateCategory,
  useDeactivateCategory,
  useUpdateCategory,
  type Category,
  type CategoryInput,
} from "../../hooks/use-categories";

type CategoryForm = {
  name: string;
  slug: string;
  description: string;
  parentId: string;
  sortOrder: number;
  isActive: boolean;
};

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  parentId: "",
  sortOrder: 0,
  isActive: true,
};

function getDescendantIds(
  categories: Category[],
  categoryId: string,
): Set<string> {
  const result = new Set<string>();
  const queue = [categoryId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;

    for (const category of categories) {
      if (category.parentId === currentId && !result.has(category.id)) {
        result.add(category.id);
        queue.push(category.id);
      }
    }
  }

  return result;
}

function getErrorMessage(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : "خطایی هنگام ذخیره اطلاعات رخ داد.";

  const messages: Record<string, string> = {
    "A category with this slug already exists.":
      "این نشانی قبلاً برای دسته‌بندی دیگری ثبت شده است.",
    "Category hierarchy cannot exceed three levels.":
      "عمق دسته‌بندی نمی‌تواند بیشتر از سه سطح باشد.",
    "Parent category was not found.": "دسته والد انتخاب‌شده معتبر نیست.",
    "A category cannot be its own parent.": "یک دسته نمی‌تواند والد خودش باشد.",
    "This parent would create a category cycle.":
      "این انتخاب باعث ایجاد چرخه در ساختار دسته‌بندی می‌شود.",
  };

  return messages[message] ?? "عملیات با مشکل مواجه شد.";
}

function CategoryRow({
  category,
  categories,
  depth,
  onEdit,
  onDeactivate,
}: {
  category: Category;
  categories: Category[];
  depth: number;
  onEdit: (category: Category) => void;
  onDeactivate: (category: Category) => void;
}) {
  const children = categories
    .filter((item) => item.parentId === category.id)
    .sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "fa"),
    );

  return (
    <>
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 last:border-b-0"
        style={{ paddingRight: `${16 + depth * 28}px` }}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {depth > 0 && (
            <span className="text-muted-foreground" aria-hidden="true">
              ↳
            </span>
          )}

          <div className="min-w-0">
            <p className="font-medium">{category.name}</p>
            <p
              dir="ltr"
              className="mt-1 text-right text-xs text-muted-foreground"
            >
              {category.slug}
            </p>
          </div>

          <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            ترتیب: {category.sortOrder}
          </span>

          <span
            className={
              category.isActive
                ? "rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-700"
                : "rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
            }
          >
            {category.isActive ? "فعال" : "غیرفعال"}
          </span>

          {children.length > 0 && (
            <span className="text-xs text-muted-foreground">
              {children.length} زیر‌دسته مستقیم
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <CategorySizeGuideEditor categoryId={category.id} categoryName={category.name} />
          <button
            type="button"
            onClick={() => onEdit(category)}
            className="text-primary hover:underline"
          >
            ویرایش
          </button>

          {category.isActive && (
            <button
              type="button"
              onClick={() => onDeactivate(category)}
              className="text-destructive hover:underline"
            >
              غیرفعال‌سازی
            </button>
          )}
        </div>
      </div>

      {children.map((child) => (
        <CategoryRow
          key={child.id}
          category={child}
          categories={categories}
          depth={depth + 1}
          onEdit={onEdit}
          onDeactivate={onDeactivate}
        />
      ))}
    </>
  );
}

export function CategoryManagement() {
  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useCategories();

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deactivateCategory = useDeactivateCategory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<Category | null>(
    null,
  );
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const isSaving = createCategory.isPending || updateCategory.isPending;

  const rootCategories = useMemo(
    () =>
      categories
        .filter((category) => category.parentId === null)
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "fa"),
        ),
    [categories],
  );

  const parentOptions = useMemo(() => {
    const excludedIds = editingCategory
      ? getDescendantIds(categories, editingCategory.id)
      : new Set<string>();

    if (editingCategory) excludedIds.add(editingCategory.id);

    return categories
      .filter((category) => !excludedIds.has(category.id))
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "fa"),
      );
  }, [categories, editingCategory]);

  function openCreate() {
    setEditingCategory(null);
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  }

  function openEdit(category: Category) {
    setEditingCategory(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      parentId: category.parentId ?? "",
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
    setFormError("");
    setDialogOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const name = form.name.trim();
    const slug = form.slug.trim();
    const description = form.description.trim();

    if (name.length < 2 || name.length > 100) {
      setFormError("نام دسته‌بندی باید بین ۲ تا ۱۰۰ نویسه باشد.");
      return;
    }

    if (slug.length < 2 || slug.length > 120) {
      setFormError("نشانی دسته‌بندی باید بین ۲ تا ۱۲۰ نویسه باشد.");
      return;
    }

    if (description.length > 1000) {
      setFormError("توضیحات نمی‌تواند بیشتر از ۱۰۰۰ نویسه باشد.");
      return;
    }

    if (!Number.isInteger(form.sortOrder) || form.sortOrder < 0) {
      setFormError("ترتیب نمایش باید یک عدد صحیح و غیرمنفی باشد.");
      return;
    }

    const input: CategoryInput = {
      name,
      slug,
      description: description || null,
      parentId: form.parentId || null,
      sortOrder: form.sortOrder,
      isActive: form.isActive,
    };

    try {
      if (editingCategory) {
        await updateCategory.mutateAsync({
          id: editingCategory.id,
          input,
        });
        toast.success("دسته‌بندی با موفقیت ویرایش شد.");
      } else {
        await createCategory.mutateAsync(input);
        toast.success("دسته‌بندی جدید ایجاد شد.");
      }

      setDialogOpen(false);
      setEditingCategory(null);
      setForm(emptyForm);
    } catch (caughtError) {
      setFormError(getErrorMessage(caughtError));
    }
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;

    try {
      await deactivateCategory.mutateAsync(deactivateTarget.id);
      toast.success("دسته‌بندی غیرفعال شد.");
      setDeactivateTarget(null);
    } catch (caughtError) {
      toast.error(getErrorMessage(caughtError));
    }
  }

  const descendantCount = deactivateTarget
    ? getDescendantIds(categories, deactivateTarget.id).size
    : 0;

  return (
    <div className="space-y-6 ">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">مدیریت دسته‌بندی‌ها</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            ایجاد و مدیریت دسته‌ها و زیر‌دسته‌های فروشگاه
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
        >
          افزودن دسته‌بندی
        </button>
      </div>

      <div className="rounded-xl border bg-background">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div>
            <h2 className="font-semibold">ساختار دسته‌بندی‌ها</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              دسته‌ها و زیر‌دسته‌ها به ترتیب نمایش داده می‌شوند.
            </p>
          </div>

          <span className="text-xs text-muted-foreground">
            {categories.length} دسته‌بندی
          </span>
        </div>

        {isLoading ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            در حال دریافت دسته‌بندی‌ها...
          </p>
        ) : isError ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? getErrorMessage(error)
                : "خطا در دریافت دسته‌بندی‌ها"}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-sm underline"
            >
              تلاش مجدد
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium">هنوز دسته‌بندی‌ای ایجاد نشده است.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              برای شروع، اولین دسته‌بندی فروشگاه را ایجاد کنید.
            </p>
          </div>
        ) : rootCategories.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            دسته اصلی معتبری برای نمایش وجود ندارد.
          </p>
        ) : (
          <div>
            {rootCategories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                categories={categories}
                depth={0}
                onEdit={openEdit}
                onDeactivate={setDeactivateTarget}
              />
            ))}
          </div>
        )}
      </div>

      {dialogOpen && (
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!open && !isSaving) setDialogOpen(false);
          }}
        >
          <DialogContent
            dir="rtl"
            className="max-h-[90vh] overflow-y-auto sm:max-w-lg overflow-hidden"
          >
            <DialogHeader className="text-right">
              <DialogTitle>
                {editingCategory ? "ویرایش دسته‌بندی" : "ایجاد دسته‌بندی جدید"}
              </DialogTitle>
              <DialogDescription>
                اطلاعات دسته‌بندی را وارد یا ویرایش کنید.
              </DialogDescription>
            </DialogHeader>

            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="category-name" className="text-sm font-medium">
                  نام دسته‌بندی
                </label>
                <input
                  id="category-name"
                  value={form.name}
                  maxLength={100}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="مثلاً کیف چرمی"
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="category-slug" className="text-sm font-medium">
                  نشانی انگلیسی (Slug)
                </label>
                <input
                  id="category-slug"
                  value={form.slug}
                  maxLength={120}
                  onChange={(event) =>
                    setForm({ ...form, slug: event.target.value })
                  }
                  placeholder="مثلاً leather-bags"
                  dir="ltr"
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-left text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  این مقدار در آدرس صفحه دسته‌بندی استفاده می‌شود.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="category-description"
                  className="text-sm font-medium"
                >
                  توضیحات
                </label>
                <textarea
                  id="category-description"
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
                <label
                  htmlFor="category-parent"
                  className="text-sm font-medium"
                >
                  دسته والد
                </label>
                <select
                  id="category-parent"
                  value={form.parentId}
                  onChange={(event) =>
                    setForm({ ...form, parentId: event.target.value })
                  }
                  className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm"
                >
                  <option value="">بدون والد (دسته اصلی)</option>
                  {parentOptions.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {!category.isActive ? " (غیرفعال)" : ""}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  حداکثر سه سطح دسته‌بندی پشتیبانی می‌شود.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="category-order"
                    className="text-sm font-medium"
                  >
                    ترتیب نمایش
                  </label>
                  <input
                    id="category-order"
                    type="number"
                    min={0}
                    step={1}
                    value={form.sortOrder}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        sortOrder:
                          event.target.value === ""
                            ? 0
                            : Number(event.target.value),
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
                  دسته‌بندی فعال باشد
                </label>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                >
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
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
                  disabled={isSaving}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  {isSaving ? "در حال ذخیره..." : "ذخیره دسته‌بندی"}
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
            if (!open && !deactivateCategory.isPending) {
              setDeactivateTarget(null);
            }
          }}
        >
          <DialogContent dir="rtl" className="sm:max-w-md">
            <DialogHeader className="text-right">
              <DialogTitle>غیرفعال‌سازی دسته‌بندی</DialogTitle>
              <DialogDescription>
                آیا از غیرفعال‌سازی «{deactivateTarget.name}» اطمینان دارید؟ این
                عملیات دسته را حذف نمی‌کند.
              </DialogDescription>
            </DialogHeader>

            {descendantCount > 0 && (
              <p className="rounded-lg bg-destructive/10 p-3 text-sm leading-7 text-destructive">
                این دسته {descendantCount} زیر‌دسته در سطوح پایین‌تر دارد. با
                غیرفعال‌شدن والد، این زیر‌دسته‌ها نیز در فروشگاه نمایش داده
                نخواهند شد؛ هرچند وضعیت ثبت‌شده آن‌ها تغییر نمی‌کند.
              </p>
            )}

            <DialogFooter className="flex-row justify-start">
              <button
                type="button"
                onClick={() => setDeactivateTarget(null)}
                disabled={deactivateCategory.isPending}
                className="rounded-lg border px-4 py-2.5 text-sm"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleDeactivate}
                disabled={deactivateCategory.isPending}
                className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deactivateCategory.isPending
                  ? "در حال انجام..."
                  : "تأیید غیرفعال‌سازی"}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <div className="mt-6 flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={() => setDeactivateTarget(null)}
          disabled={deactivateCategory.isPending}
          className="rounded-lg border px-4 py-2.5 text-sm"
        >
          انصراف
        </button>

        <button
          type="button"
          onClick={handleDeactivate}
          disabled={deactivateCategory.isPending}
          className="rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {deactivateCategory.isPending
            ? "در حال انجام..."
            : "تأیید غیرفعال‌سازی"}
        </button>
      </div>
    </div>
  );
}
