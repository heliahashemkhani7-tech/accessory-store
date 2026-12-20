"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";

import type { ApiResponse } from "@/shared/types";

type PublicCategory = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
};

type NavigationItem = {
  id: string;
  title: string;
  url: string;
  children: NavigationItem[];
};

async function getCategories(): Promise<PublicCategory[]> {
  const response = await fetch("/api/categories", {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("دریافت دسته‌بندی‌ها با خطا مواجه شد.");
  }

  const result: ApiResponse<PublicCategory[]> = await response.json();

  if (!result.success) {
    throw new Error("دریافت دسته‌بندی‌ها با خطا مواجه شد.");
  }

  return result.data;
}

function buildCategoryTree(
  categories: PublicCategory[],
  parentId: string | null = null,
): NavigationItem[] {
  return categories
    .filter((category) => category.parentId === parentId)
    .sort(
      (first, second) =>
        first.sortOrder - second.sortOrder ||
        first.name.localeCompare(second.name, "fa"),
    )
    .map((category) => ({
      id: category.id,
      title: category.name,
      url: `/products?category=${encodeURIComponent(category.slug)}`,
      children: buildCategoryTree(categories, category.id),
    }));
}

function DesktopCategoryLinks({
  item,
  depth = 0,
}: {
  item: NavigationItem;
  depth?: number;
}) {
  const isRoot = depth === 0;

  return (
    <li>
      <Link
        href={item.url}
        className={
          isRoot
            ? "mb-3 inline-flex border-b border-brand-line pb-2 text-sm font-semibold text-brand-brown transition-colors hover:border-brand-rose-gold hover:text-brand-rose-gold"
            : depth === 1
              ? "block rounded-md px-2 py-1.5 text-sm text-brand-brown transition-colors hover:bg-brand-muted-surface hover:text-brand-rose-gold"
              : "block rounded-md px-2 py-1 text-xs text-brand-muted transition-colors hover:bg-brand-muted-surface hover:text-brand-rose-gold"
        }
      >
        {item.title}
      </Link>

      {item.children.length > 0 && (
        <ul
          className={
            isRoot
              ? "space-y-1.5"
              : "mr-3 mt-1 space-y-1 border-r border-brand-line pr-3"
          }
        >
          {item.children.map((child) => (
            <DesktopCategoryLinks
              key={child.id}
              item={child}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function DesktopMenuItem({
  item,
  isPending,
  isError,
}: {
  item: NavigationItem;
  isPending: boolean;
  isError: boolean;
}) {
  const hasChildren = item.children.length > 0;
  const isShop = item.id === "shop";

  return (
    <li className="group relative">
      <Link
        href={item.url}
        aria-haspopup={isShop ? "true" : undefined}
        className="flex items-center gap-1.5 border-b-2 border-transparent py-3 text-sm text-brand-brown transition-colors duration-200 hover:border-brand-rose-gold hover:text-brand-rose-gold focus-visible:border-brand-rose-gold focus-visible:outline-none"
      >
        {item.title}
        {isShop && (
          <ChevronDown
            className="size-3.5 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
            aria-hidden="true"
          />
        )}
      </Link>

      {isShop && (
        <div className="invisible absolute right-1/2 top-full z-50 w-[min(1000px,calc(100vw-2rem))] translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <div
            aria-label="دسته‌بندی‌های فروشگاه"
            className="max-h-[min(70vh,36rem)] overflow-y-auto rounded-2xl border border-brand-line/80 bg-card/95 p-5 shadow-floating backdrop-blur-xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-brand-line/70 pb-4">
              <div>
                <p className="text-sm font-semibold text-brand-brown">
                  دسته‌بندی محصولات
                </p>
                <p className="mt-1 text-xs text-brand-muted">
                  دنیای اکسسوری‌های GEMMA را کشف کنید
                </p>
              </div>

              <Link
                href="/products"
                className="shrink-0 rounded-full border border-brand-line px-3 py-2 text-xs text-brand-brown transition-colors hover:border-brand-rose-gold hover:text-brand-rose-gold"
              >
                مشاهده همه محصولات
              </Link>
            </div>

            {isPending ? (
              <p className="py-6 text-center text-sm text-brand-muted">
                در حال دریافت دسته‌بندی‌ها...
              </p>
            ) : isError ? (
              <p className="py-6 text-center text-sm text-brand-muted">
                در حال حاضر دسته‌بندی‌ها در دسترس نیستند.
              </p>
            ) : hasChildren ? (
              <ul
                className="grid items-start gap-x-7 gap-y-6"
                style={{
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                }}
              >
                {item.children.map((category) => (
                  <DesktopCategoryLinks
                    key={category.id}
                    item={category}
                  />
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-brand-muted">
                هنوز دسته‌بندی‌ای ثبت نشده است.
              </p>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
function MobileMenuItem({
  item,
  onNavigate,
}: {
  item: NavigationItem;
  onNavigate: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = item.children.length > 0;

  if (!hasChildren) {
    return (
      <Link
        href={item.url}
        onClick={onNavigate}
        className="block rounded-lg px-3 py-2.5 text-sm text-brand-brown transition-colors duration-300 hover:bg-background hover:text-brand-rose-gold"
      >
        {item.title}
      </Link>
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 py-3 text-right text-sm font-medium text-brand-brown transition-colors duration-300 hover:text-brand-rose-gold"
      >
        <span>{item.title}</span>
        <ChevronDown
          className={`size-4 shrink-0 text-brand-muted transition-transform duration-350 ease-in-out ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-350 ease-in-out ${
          isOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="mb-2 mr-1 px-2 py-2">
            <Link
              href={item.url}
              onClick={onNavigate}
              tabIndex={isOpen ? 0 : -1}
              className="mb-1 block rounded-lg px-3 py-2.5 text-xs font-medium text-brand-rose-gold transition-colors duration-300 hover:bg-background"
            >
              مشاهده همه
            </Link>

            <ul className="space-y-0.5 border-r border-brand-line pr-2">
              {item.children.map((child) => (
                <li key={child.id}>
                  <MobileMenuItem
                    item={child}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StoreNavigation() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const {
    data: categories = [],
    isError: categoriesError,
    isPending: categoriesPending,
  } = useQuery({
    queryKey: ["store-categories", "header"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const items: NavigationItem[] = [
    {
      id: "home",
      title: "خانه",
      url: "/",
      children: [],
    },
    {
      id: "shop",
      title: "فروشگاه",
      url: "/products",
      children: buildCategoryTree(categories),
    },
    {
      id: "newest",
      title: "جدیدترین‌ها",
      url: "/products?sortBy=newest",
      children: [],
    },
    {
      id: "blog",
      title: "بلاگ",
      url: "/blog",
      children: [],
    },
    {
      id: "about",
      title: "درباره ما",
      url: "/about",
      children: [],
    },
    {
      id: "contact",
      title: "تماس با ما",
      url: "/contact",
      children: [],
    },
  ];

  const isPending = categoriesPending;
  const isError = categoriesError;
  const closeMobileMenu = () => setIsMobileOpen(false);

  return (
    <div>
      <nav aria-label="منوی اصلی فروشگاه" className="hidden md:block">
        <ul className="flex min-h-9 items-center justify-center gap-7 lg:gap-10">
          {items.map((item) => (
            <DesktopMenuItem
              key={item.id}
              item={item}
              isPending={isPending}
              isError={isError}
            />
          ))}
        </ul>
      </nav>

      <div className="relative md:hidden">
        <button
          type="button"
          aria-label={isMobileOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={isMobileOpen}
          aria-controls="gemma-mobile-menu"
          onClick={() => setIsMobileOpen((current) => !current)}
          className="flex min-h-9 w-full items-center justify-between px-1 py-2 text-sm text-brand-brown transition-colors duration-300 hover:text-brand-rose-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2">
            {isMobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
            دسته‌بندی محصولات
          </span>
          <ChevronDown
            className={`size-4 text-brand-muted transition-transform duration-450 ease-in-out ${
              isMobileOpen ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>

        <div
          id="gemma-mobile-menu"
          aria-hidden={!isMobileOpen}
          className={`absolute inset-x-0 top-full z-50 grid transition-[grid-template-rows,opacity] duration-450 ease-in-out ${
            isMobileOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <nav
              aria-label="منوی موبایل"
              inert={!isMobileOpen}
              className="max-h-[70vh] overflow-y-auto rounded-b-xl border border-t-0 border-brand-line bg-card px-3 pb-3 shadow-floating"
            >
              {isPending && (
                <p className="py-3 text-sm text-brand-muted">
                  در حال دریافت دسته‌بندی‌ها...
                </p>
              )}

              {isError && (
                <p className="py-3 text-sm text-brand-muted">
                  در حال حاضر دسته‌بندی‌ها در دسترس نیستند.
                </p>
              )}

              {!isPending && !isError && items.length === 0 && (
                <Link
                  href="/products"
                  onClick={closeMobileMenu}
                  className="block py-3 text-sm text-brand-brown"
                >
                  مشاهده همه محصولات
                </Link>
              )}

              {items.map((item) => (
                <MobileMenuItem
                  key={item.id}
                  item={item}
                  onNavigate={closeMobileMenu}
                />
              ))}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}