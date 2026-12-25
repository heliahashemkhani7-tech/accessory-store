"use client";

import { useMemo, type FormEvent, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
} from "lucide-react";

import { ProductCard } from "@/components/store/home/product-card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  useStorefrontBrands,
  useStorefrontCategories,
  useStorefrontProducts,
  type StorefrontAttribute,
  type StorefrontBrand,
  type StorefrontCategory,
} from "../hooks/use-storefront-products";

const PAGE_SIZE = 12;

const tomanFormatter = new Intl.NumberFormat("fa-IR");

type RadioGroupSuffix = "mobile" | "desktop";

type FilterPanelProps = {
  categories: StorefrontCategory[];
  brands: StorefrontBrand[];
  attributes: StorefrontAttribute[];
  selectedCategory: string;
  selectedBrand: string;
  selectedAttributes: string[];
  inStock: string;
  hasDiscount: string;
  minPrice: string;
  maxPrice: string;
  radioGroupSuffix: RadioGroupSuffix;
  onCategoryChange: (value: string) => void;
  onBrandChange: (value: string) => void;
  onAttributeChange: (value: string, checked: boolean) => void;
  onStockChange: (value: string) => void;
  onDiscountChange: (checked: boolean) => void;
  onPriceSubmit: (min: string, max: string) => void;
  onClear: () => void;
};

function CategoryOptionList({
  categories,
  selectedCategory,
  onCategoryChange,
  parentId,
  depth,
  radioGroupSuffix,
}: {
  categories: StorefrontCategory[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  parentId: string | null;
  depth: number;
  radioGroupSuffix: RadioGroupSuffix;
}) {
  const children = categories.filter(
    (category) => category.parentId === parentId,
  );

  if (children.length === 0) return null;

  return (
    <div className="space-y-3">
      {children.map((category) => (
        <div key={category.id} className="space-y-3">
          <label
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown"
            style={{ paddingRight: `${depth * 18}px` }}
          >
            <input
              type="radio"
              name={`category-${radioGroupSuffix}`}
              checked={selectedCategory === category.slug}
              onChange={() => onCategoryChange(category.slug)}
              style={{ accentColor: "#77784f" }}
            />
            <span className="text-brand-muted">{category.name}</span>
          </label>

          <CategoryOptionList
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            parentId={category.id}
            depth={depth + 1}
            radioGroupSuffix={radioGroupSuffix}
          />
        </div>
      ))}
    </div>
  );
}

function FilterPanel({
  categories,
  brands,
  attributes,
  selectedCategory,
  selectedBrand,
  selectedAttributes,
  inStock,
  hasDiscount,
  minPrice,
  maxPrice,
  radioGroupSuffix,
  onCategoryChange,
  onBrandChange,
  onAttributeChange,
  onStockChange,
  onDiscountChange,
  onPriceSubmit,
  onClear,
}: FilterPanelProps) {
  const [minimum, setMinimum] = useState(minPrice);
  const [maximum, setMaximum] = useState(maxPrice);
  const [priceError, setPriceError] = useState("");

  function submitPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const min = minimum.trim();
    const max = maximum.trim();

    if (
      (min && (!Number.isSafeInteger(Number(min)) || Number(min) < 0)) ||
      (max && (!Number.isSafeInteger(Number(max)) || Number(max) < 0))
    ) {
      setPriceError("لطفاً مبلغ معتبر و غیرمنفی وارد کنید.");
      return;
    }

    if (min && max && Number(min) > Number(max)) {
      setPriceError("حداقل قیمت نمی‌تواند بیشتر از حداکثر قیمت باشد.");
      return;
    }

    setPriceError("");
    onPriceSubmit(min, max);
  }

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between border-b border-brand-line pb-4">
        <h3 className="font-semibold text-brand-brown">فیلتر محصولات</h3>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 text-xs text-brand-rose-gold transition-colors hover:text-brand-brown"
        >
          <RotateCcw size={14} />
          حذف فیلترها
        </button>
      </div>

      <section>
        <h4 className="mb-3 text-sm font-semibold">دسته‌بندی</h4>

        <div className="max-h-64 space-y-3 overflow-y-auto">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown">
            <input
              type="radio"
              name={`category-${radioGroupSuffix}`}
              checked={!selectedCategory}
              onChange={() => onCategoryChange("")}
              style={{ accentColor: "#77784f" }}
            />
            همه دسته‌بندی‌ها
          </label>

          <CategoryOptionList
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            parentId={null}
            depth={0}
            radioGroupSuffix={radioGroupSuffix}
          />
        </div>
      </section>

      <section className="border-t border-brand-line pt-5">
        <h4 className="mb-3 text-sm font-semibold">محدوده قیمت (تومان)</h4>

        <form onSubmit={submitPrice} noValidate className="space-y-3">
          <input
            type="number"
            min="0"
            value={minimum}
            onChange={(event) => setMinimum(event.target.value)}
            placeholder="حداقل قیمت"
            aria-label="حداقل قیمت"
            className="h-10 w-full rounded-lg border border-brand-line bg-brand-ivory px-3 text-sm outline-none transition-colors focus:border-brand-rose-gold"
          />

          <input
            type="number"
            min="0"
            value={maximum}
            onChange={(event) => setMaximum(event.target.value)}
            placeholder="حداکثر قیمت"
            aria-label="حداکثر قیمت"
            className="h-10 w-full rounded-lg border border-brand-line bg-brand-ivory px-3 text-sm outline-none transition-colors focus:border-brand-rose-gold"
          />

          {priceError ? (
            <p role="alert" className="text-xs text-brand-danger">
              {priceError}
            </p>
          ) : null}

          <button
            type="submit"
            className="h-10 w-full rounded-full border border-brand-olive text-sm font-medium text-brand-olive transition-colors hover:bg-brand-olive hover:text-brand-ivory"
          >
            اعمال محدوده قیمت
          </button>
        </form>
      </section>

      <section className="border-t border-brand-line pt-5">
        <h4 className="mb-3 text-sm font-semibold">برند</h4>

        <div className="max-h-52 space-y-3 overflow-y-auto">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown">
            <input
              type="radio"
              name={`brand-${radioGroupSuffix}`}
              checked={!selectedBrand}
              onChange={() => onBrandChange("")}
              style={{ accentColor: "#77784f" }}
            />
            همه برندها
          </label>

          {brands.map((brand) => (
            <label
              key={brand.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown"
            >
              <input
                type="radio"
                name={`brand-${radioGroupSuffix}`}
                checked={selectedBrand === brand.id}
                onChange={() => onBrandChange(brand.id)}
                style={{ accentColor: "#77784f" }}
              />
              {brand.name}
            </label>
          ))}
        </div>
      </section>

      {attributes.map((attribute) => (
        <section key={attribute.id} className="border-t border-brand-line pt-5">
          <h4 className="mb-3 text-sm font-semibold">{attribute.name}</h4>

          <div className="max-h-52 space-y-3 overflow-y-auto">
            {attribute.values.map((value) => (
              <label
                key={value.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown"
              >
                <input
                  type="checkbox"
                  checked={selectedAttributes.includes(value.id)}
                  onChange={(event) =>
                    onAttributeChange(value.id, event.target.checked)
                  }
                  className="size-4"
                  style={{ accentColor: "#77784f" }}
                />
                {value.value}
              </label>
            ))}
          </div>
        </section>
      ))}

      <section className="border-t border-brand-line pt-5">
        <h4 className="mb-3 text-sm font-semibold">وضعیت موجودی</h4>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown">
            <input
              type="radio"
              name={`stock-${radioGroupSuffix}`}
              checked={!inStock}
              onChange={() => onStockChange("")}
              style={{ accentColor: "#77784f" }}
            />
            همه محصولات
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown">
            <input
              type="radio"
              name={`stock-${radioGroupSuffix}`}
              checked={inStock === "true"}
              onChange={() => onStockChange("true")}
              style={{ accentColor: "#77784f" }}
            />
            فقط کالاهای موجود
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors has-[:checked]:bg-brand-olive/10 has-[:checked]:font-semibold has-[:checked]:text-brand-brown">
            <input
              type="radio"
              name={`stock-${radioGroupSuffix}`}
              checked={inStock === "false"}
              onChange={() => onStockChange("false")}
              style={{ accentColor: "#77784f" }}
            />
            فقط کالاهای ناموجود
          </label>
        </div>
      </section>

      <section className="border-t border-brand-line pt-5">
        <h4 className="mb-3 text-sm font-semibold">تخفیف</h4>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-brand-muted transition-colors hover:bg-brand-olive/5">
          <input
            type="checkbox"
            checked={hasDiscount === "true"}
            onChange={(event) => onDiscountChange(event.target.checked)}
            className="size-4"
            style={{ accentColor: "#77784f" }}
          />
          فقط کالاهای تخفیف‌دار
        </label>
      </section>
    </div>
  );
}

type StorefrontProductsPageProps = {
  isAuthenticated: boolean;
  userId?: string;
};

export function StorefrontProductsPage({
  isAuthenticated,
  userId,
}: StorefrontProductsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const brandId = searchParams.get("brandId") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const inStock = searchParams.get("inStock") ?? "";
  const hasDiscount = searchParams.get("hasDiscount") ?? "";
  const sortParam = searchParams.get("sortBy") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const attributeValueIds = (searchParams.get("attributeValueIds") ?? "")
    .split(",")
    .filter(Boolean);

  const sortBy: "newest" | "price_asc" | "price_desc" =
    sortParam === "price_asc" || sortParam === "price_desc"
      ? sortParam
      : "newest";

  const filters = useMemo(
    () => ({
      search: search || undefined,
      category: category || undefined,
      brandId: brandId || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      attributeValueIds,
      inStock: inStock === "" ? undefined : inStock === "true",
      hasDiscount: hasDiscount === "true" ? true : undefined,
      sortBy,
      page,
      limit: PAGE_SIZE,
    }),
    [
      search,
      category,
      brandId,
      minPrice,
      maxPrice,
      searchParams,
      inStock,
      hasDiscount,
      sortBy,
      page,
    ],
  );

  const productsQuery = useStorefrontProducts(filters);
  const categoriesQuery = useStorefrontCategories();
  const brandsQuery = useStorefrontBrands();

  const categories = categoriesQuery.data ?? [];

  const selectedCategory = categories.find((item) => item.slug === category);

  const brands = (brandsQuery.data ?? []).filter(
    (brand) =>
      !selectedCategory ||
      brand.categoryIds.length === 0 ||
      brand.categoryIds.includes(selectedCategory.id),
  );

  const attributes = productsQuery.data?.attributes ?? [];

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    if (!("page" in updates)) {
      params.delete("page");
    }

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function updateAttributes(value: string, checked: boolean) {
    const next = new Set(attributeValueIds);

    if (checked) {
      next.add(value);
    } else {
      next.delete(value);
    }

    updateParams({
      attributeValueIds: next.size > 0 ? [...next].join(",") : null,
    });
  }

  function clearFilters() {
    router.push(pathname, { scroll: false });
  }

  const result = productsQuery.data;
  const totalPages = result?.totalPages ?? 0;

  const filterPanelProps: Omit<FilterPanelProps, "radioGroupSuffix"> = {
    categories,
    brands,
    attributes,
    selectedCategory: category,
    selectedBrand: brandId,
    selectedAttributes: attributeValueIds,
    inStock,
    hasDiscount,
    minPrice,
    maxPrice,

    onCategoryChange: (value) => {
      updateParams({
        category: value || null,
        attributeValueIds: null,
      });
    },

    onBrandChange: (value) => updateParams({ brandId: value || null }),

    onAttributeChange: updateAttributes,

    onStockChange: (value) => updateParams({ inStock: value || null }),

    onDiscountChange: (checked) =>
      updateParams({ hasDiscount: checked ? "true" : null }),

    onPriceSubmit: (min, max) =>
      updateParams({
        minPrice: min || null,
        maxPrice: max || null,
      }),

    onClear: clearFilters,
  };

  return (
    <div className="min-h-screen bg-brand-cream px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="mb-8 border-b border-brand-line pb-6">
          <nav
            aria-label="مسیر صفحه"
            className="mb-4 flex items-center gap-2 text-xs text-brand-muted"
          >
            <Link
              href="/"
              className="transition-colors hover:text-brand-rose-gold"
            >
              خانه
            </Link>

            <ChevronLeft size={14} />

            <span className="text-brand-brown">محصولات</span>
          </nav>

          <p className="mb-2 text-xs font-medium tracking-[0.2em] text-brand-rose-gold">
            مجموعه‌ی GEMMA
          </p>

          <h1 className="text-2xl font-semibold text-brand-brown sm:text-3xl">
            {selectedCategory?.name ?? "همه محصولات"}
          </h1>

          <p className="mt-3 text-sm leading-7 text-brand-muted">
            انتخابی ظریف از اکسسوری‌ها برای کامل کردن استایل شما
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-brand-muted">
            <span className="font-medium text-brand-brown">
              {result ? tomanFormatter.format(result.total) : "—"}
            </span>
            محصول
          </div>

          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger className="inline-flex h-10 items-center gap-2 rounded-full border border-brand-line bg-brand-ivory px-4 text-sm text-brand-brown transition-colors hover:border-brand-rose-gold lg:hidden">
                <Filter size={16} />
                فیلترها
              </SheetTrigger>

              <SheetContent
                side="right"
                className="w-[min(90vw,360px)] overflow-y-auto p-5"
              >
                <SheetHeader className="px-0">
                  <SheetTitle>فیلتر محصولات</SheetTitle>
                </SheetHeader>

                <FilterPanel {...filterPanelProps} radioGroupSuffix="mobile" />
              </SheetContent>
            </Sheet>

            <label className="flex h-10 items-center gap-2 rounded-full border border-brand-line bg-brand-ivory px-3">
              <SlidersHorizontal size={15} className="text-brand-muted" />

              <span className="hidden text-xs text-brand-muted sm:inline">
                مرتب‌سازی:
              </span>

              <select
                value={sortBy}
                onChange={(event) =>
                  updateParams({ sortBy: event.target.value })
                }
                aria-label="مرتب‌سازی محصولات"
                className="max-w-36 bg-transparent text-xs text-brand-brown outline-none"
              >
                <option value="newest">جدیدترین</option>
                <option value="price_asc">ارزان‌ترین</option>
                <option value="price_desc">گران‌ترین</option>
              </select>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="hidden h-fit rounded-2xl border border-brand-line bg-brand-ivory p-5 lg:block">
            <FilterPanel {...filterPanelProps} radioGroupSuffix="desktop" />
          </aside>

          <section aria-label="فهرست محصولات">
            {productsQuery.isFetching ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl border border-brand-line bg-brand-ivory p-4"
                  >
                    <div className="mb-5 aspect-[4/5] rounded-xl bg-brand-muted-surface" />
                    <div className="mb-3 h-3 w-1/3 rounded bg-brand-muted-surface" />
                    <div className="mb-4 h-4 w-3/4 rounded bg-brand-muted-surface" />
                    <div className="h-4 w-1/2 rounded bg-brand-muted-surface" />
                  </div>
                ))}
              </div>
            ) : productsQuery.isError ? (
              <div
                role="alert"
                className="rounded-2xl border border-brand-line bg-brand-ivory px-6 py-16 text-center"
              >
                <p className="font-medium text-brand-brown">
                  دریافت محصولات با مشکل مواجه شد.
                </p>

                <p className="mt-2 text-sm text-brand-muted">
                  {productsQuery.error.message}
                </p>

                <button
                  type="button"
                  onClick={() => productsQuery.refetch()}
                  className="mt-5 rounded-full bg-brand-olive px-6 py-2.5 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
                >
                  تلاش مجدد
                </button>
              </div>
            ) : result?.items.length ? (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-4">
                  {result.items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      showActions
                      isAuthenticated={isAuthenticated}
                      userId={userId}
                    />
                  ))}
                </div>

                {totalPages > 1 ? (
                  <nav
                    aria-label="صفحه‌بندی محصولات"
                    className="mt-12 flex items-center justify-center gap-2"
                  >
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateParams({ page: String(page - 1) })}
                      aria-label="صفحه قبلی"
                      className="flex size-10 items-center justify-center rounded-full border border-brand-line bg-brand-ivory text-brand-brown transition-colors hover:border-brand-rose-gold disabled:opacity-40"
                    >
                      <ChevronRight size={17} />
                    </button>

                    {Array.from({ length: totalPages }, (_, index) => index + 1)
                      .filter(
                        (number) =>
                          number === 1 ||
                          number === totalPages ||
                          Math.abs(number - page) <= 1,
                      )
                      .map((number, index, visiblePages) => (
                        <span key={number} className="contents">
                          {index > 0 && number - visiblePages[index - 1] > 1 ? (
                            <span className="px-1 text-brand-muted">…</span>
                          ) : null}

                          <button
                            type="button"
                            onClick={() =>
                              updateParams({ page: String(number) })
                            }
                            aria-current={page === number ? "page" : undefined}
                            className={`size-10 rounded-full text-sm transition-colors ${
                              page === number
                                ? "bg-brand-olive text-brand-ivory"
                                : "border border-brand-line bg-brand-ivory text-brand-brown hover:border-brand-rose-gold"
                            }`}
                          >
                            {tomanFormatter.format(number)}
                          </button>
                        </span>
                      ))}

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => updateParams({ page: String(page + 1) })}
                      aria-label="صفحه بعدی"
                      className="flex size-10 items-center justify-center rounded-full border border-brand-line bg-brand-ivory text-brand-brown transition-colors hover:border-brand-rose-gold disabled:opacity-40"
                    >
                      <ChevronLeft size={17} />
                    </button>
                  </nav>
                ) : null}
              </>
            ) : (
              <div className="rounded-2xl border border-brand-line bg-brand-ivory px-6 py-20 text-center">
                <p className="text-lg font-semibold text-brand-brown">
                  محصولی پیدا نشد
                </p>

                <p className="mt-3 text-sm leading-7 text-brand-muted">
                  با تغییر فیلترها می‌توانید محصولات بیشتری را ببینید.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-full bg-brand-olive px-7 py-3 text-sm text-brand-ivory transition-colors hover:bg-brand-olive-hover"
                >
                  حذف فیلترها
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
