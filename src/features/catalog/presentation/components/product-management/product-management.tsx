"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  useArchiveProduct,
  useProducts,
  type Product,
  type ProductStatus,
} from "../../hooks/use-products";
import { useProductFormData } from "../../hooks/use-product-form-data";
import { ProductForm } from "./product-form";

const PAGE_SIZE = 10;

const statusLabels: Record<ProductStatus, string> = {
  DRAFT: "پیش‌نویس",
  ACTIVE: "فعال",
  ARCHIVED: "آرشیوشده",
};

const statusStyles: Record<ProductStatus, string> = {
  DRAFT: "bg-yellow-100 text-yellow-800",
  ACTIVE: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-700",
};

export function ProductManagement() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProductStatus | "">("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [sortBy, setSortBy] = useState<
    "newest" | "price_asc" | "price_desc"
  >("newest");
  const [page, setPage] = useState(1);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | undefined>();
  const [productToArchive, setProductToArchive] =
    useState<Product | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useProducts({
    search: search.trim() || undefined,
    status: status || undefined,
    categoryId: categoryId || undefined,
    brandId: brandId || undefined,
    sortBy,
    page,
    limit: PAGE_SIZE,
  });

  const {
    data: formData,
    isLoading: isFormDataLoading,
    isError: isFormDataError,
  } = useProductFormData();

  const archiveProduct = useArchiveProduct();

  const totalPages = Math.max(
    1,
    Math.ceil((data?.total ?? 0) / PAGE_SIZE),
  );

  async function handleArchive() {
    if (!productToArchive) return;

    try {
      await archiveProduct.mutateAsync(productToArchive.id);
      toast.success("محصول با موفقیت آرشیو شد.");
      setProductToArchive(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "خطا در آرشیو محصول",
      );
    }
  }

  function resetFilters() {
    setSearch("");
    setStatus("");
    setCategoryId("");
    setBrandId("");
    setSortBy("newest");
    setPage(1);
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت محصولات</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            مشاهده، جست‌وجو و مدیریت محصولات فروشگاه
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingProductId(undefined);
              setIsProductFormOpen(true);
            }}
            className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground"
          >
            افزودن محصول
          </button>

        <div className="rounded-lg border bg-background px-4 py-2 text-sm">
          تعداد کل محصولات:
          <strong className="mr-2">{data?.total ?? "—"}</strong>
        </div>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border bg-background p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <label htmlFor="product-search" className="text-sm font-medium">
              جست‌وجوی محصول
            </label>
            <input
              id="product-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="نام محصول..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="product-status" className="text-sm font-medium">
              وضعیت
            </label>
            <select
              id="product-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as ProductStatus | "");
                setPage(1);
              }}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">همه وضعیت‌ها</option>
              <option value="ACTIVE">فعال</option>
              <option value="DRAFT">پیش‌نویس</option>
              <option value="ARCHIVED">آرشیوشده</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="product-category" className="text-sm font-medium">
              دسته‌بندی
            </label>
            <select
              id="product-category"
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPage(1);
              }}
              disabled={isFormDataLoading}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">همه دسته‌بندی‌ها</option>
              {formData?.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="product-brand" className="text-sm font-medium">
              برند
            </label>
            <select
              id="product-brand"
              value={brandId}
              onChange={(event) => {
                setBrandId(event.target.value);
                setPage(1);
              }}
              disabled={isFormDataLoading}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">همه برندها</option>
              {formData?.brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="w-full space-y-2 sm:w-64">
            <label htmlFor="product-sort" className="text-sm font-medium">
              مرتب‌سازی
            </label>
            <select
              id="product-sort"
              value={sortBy}
              onChange={(event) => {
                setSortBy(
                  event.target.value as
                    | "newest"
                    | "price_asc"
                    | "price_desc",
                );
                setPage(1);
              }}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="newest">جدیدترین</option>
              <option value="price_asc">قیمت: از کم به زیاد</option>
              <option value="price_desc">قیمت: از زیاد به کم</option>
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="h-10 rounded-md border px-4 text-sm transition hover:bg-muted"
          >
            پاک کردن فیلترها
          </button>
        </div>

        {isFormDataError && (
          <p className="text-sm text-destructive">
            دریافت دسته‌بندی‌ها و برندها با خطا مواجه شد.
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border bg-background">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            در حال دریافت محصولات...
          </div>
        ) : isError ? (
          <div className="space-y-3 p-12 text-center">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? error.message
                : "دریافت محصولات با خطا مواجه شد."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
            >
              تلاش مجدد
            </button>
          </div>
        ) : !data?.items.length ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            محصولی با این مشخصات پیدا نشد.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-right text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">نام محصول</th>
                    <th className="px-4 py-3 font-medium">اسلاگ</th>
                    <th className="px-4 py-3 font-medium">دسته‌بندی</th>
                    <th className="px-4 py-3 font-medium">برند</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">تاریخ ایجاد</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {data.items.map((product) => {
                    const category = formData?.categories.find(
                      (item) => item.id === product.categoryId,
                    );
                    const brand = formData?.brands.find(
                      (item) => item.id === product.brandId,
                    );

                    return (
                      <tr key={product.id} className="hover:bg-muted/30">
                        <td className="px-4 py-4 font-medium">
                          {product.name}
                        </td>
                        <td className="px-4 py-4 text-muted-foreground">
                          {product.slug}
                        </td>
                        <td className="px-4 py-4">
                          {category?.name ?? "—"}
                        </td>
                        <td className="px-4 py-4">
                          {brand?.name ?? "بدون برند"}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[product.status]}`}
                          >
                            {statusLabels[product.status]}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-muted-foreground">
                          {new Date(product.createdAt).toLocaleDateString(
                            "fa-IR",
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProductId(product.id);
                              setIsProductFormOpen(true);
                            }}
                            className="rounded-md px-3 py-1.5 text-xs transition hover:bg-muted"
                          >
                            ویرایش
                          </button>
                          {product.status !== "ARCHIVED" && (
                            <button
                              type="button"
                              onClick={() => setProductToArchive(product)}
                              className="rounded-md px-3 py-1.5 text-xs text-destructive transition hover:bg-destructive/10"
                            >
                              آرشیو
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4">
              <span className="text-sm text-muted-foreground">
                صفحه {page} از {totalPages} — {data.total} محصول
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  قبلی
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {isProductFormOpen && (
        <ProductForm
          productId={editingProductId}
          onClose={() => {
            setIsProductFormOpen(false);
            setEditingProductId(undefined);
          }}
        />
      )}

      {productToArchive && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setProductToArchive(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-dialog-title"
            className="w-full max-w-md space-y-5 rounded-xl bg-background p-6 shadow-xl"
          >
            <div className="space-y-2">
              <h2 id="archive-dialog-title" className="text-lg font-semibold">
                آرشیو محصول
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                آیا از آرشیو محصول «{productToArchive.name}» اطمینان داری؟
                این محصول دیگر به‌عنوان محصول فعال نمایش داده نمی‌شود.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={archiveProduct.isPending}
                onClick={() => setProductToArchive(null)}
                className="rounded-md border px-4 py-2 text-sm"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={archiveProduct.isPending}
                onClick={handleArchive}
                className="rounded-md bg-destructive px-4 py-2 text-sm text-destructive-foreground disabled:opacity-50"
              >
                {archiveProduct.isPending ? "در حال انجام..." : "تأیید آرشیو"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}