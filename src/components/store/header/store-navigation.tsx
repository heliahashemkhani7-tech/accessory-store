"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";

import type { MenuTreeItem } from "@/features/content/domain/entities/menu.entity";
import type { ApiResponse } from "@/shared/types";

type PublicMenu = {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  items: MenuTreeItem[];
};

async function getHeaderMenu(): Promise<PublicMenu | null> {
  const response = await fetch("/api/menus/header", {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error("دریافت منوی فروشگاه با خطا مواجه شد.");
  }

  const result: ApiResponse<PublicMenu> = await response.json();

  if (!result.success) {
    throw new Error("دریافت منوی فروشگاه با خطا مواجه شد.");
  }

  return result.data;
}

function DesktopMenuItem({ item }: { item: MenuTreeItem }) {
  const hasChildren = item.children.length > 0;

  return (
    <li className="group relative">
      <Link
        href={item.url}
        className="flex items-center gap-1.5 border-b-2 border-transparent py-3 text-sm text-brand-brown transition-colors hover:border-brand-rose-gold hover:text-brand-rose-gold focus-visible:border-brand-rose-gold focus-visible:outline-none"
      >
        {item.title}
        {hasChildren && (
          <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
        )}
      </Link>

      {hasChildren && (
        <ul className="invisible absolute right-0 top-full z-50 min-w-52 translate-y-2 rounded-xl border border-brand-line bg-card p-2 opacity-0 shadow-floating transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
          {item.children.map((child) => (
            <li key={child.id}>
              <Link
                href={child.url}
                className="block rounded-lg px-4 py-2.5 text-sm text-brand-brown transition-colors hover:bg-brand-muted-surface hover:text-brand-rose-gold"
              >
                {child.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function MobileMenuItem({
  item,
  onNavigate,
}: {
  item: MenuTreeItem;
  onNavigate: () => void;
}) {
  const hasChildren = item.children.length > 0;

  if (!hasChildren) {
    return (
      <Link
        href={item.url}
        onClick={onNavigate}
        className="block border-b border-brand-line py-3 text-sm text-brand-brown transition-colors hover:text-brand-rose-gold"
      >
        {item.title}
      </Link>
    );
  }

  return (
    <details className="border-b border-brand-line group">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm text-brand-brown [&::-webkit-details-marker]:hidden">
        {item.title}
        <ChevronDown className="size-4 text-brand-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>

      <div className="pb-3 pr-4">
        <Link
          href={item.url}
          onClick={onNavigate}
          className="block py-2 text-sm text-brand-muted"
        >
          مشاهده همه
        </Link>
        {item.children.map((child) => (
          <MobileMenuItem
            key={child.id}
            item={child}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </details>
  );
}

export function StoreNavigation() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const { data: menu, isError, isPending } = useQuery({
    queryKey: ["store-menu", "header"],
    queryFn: getHeaderMenu,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const items = menu?.items ?? [];
  const closeMobileMenu = () => setIsMobileOpen(false);

  return (
    <div className="border-t border-brand-line">
      <nav aria-label="منوی اصلی فروشگاه" className="hidden md:block">
        <ul className="flex min-h-9 items-center justify-center gap-7 lg:gap-10">
          {items.map((item) => (
            <DesktopMenuItem key={item.id} item={item} />
          ))}
        </ul>
      </nav>

      <div className="md:hidden">
        <button
          type="button"
          aria-label={isMobileOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={isMobileOpen}
          aria-controls="gemma-mobile-menu"
          onClick={() => setIsMobileOpen((current) => !current)}
          className="flex min-h-9 w-full items-center justify-between py-2 text-sm text-brand-brown transition-colors hover:text-brand-rose-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            className={`size-4 text-brand-muted transition-transform ${isMobileOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isMobileOpen && (
          <nav
            id="gemma-mobile-menu"
            aria-label="منوی موبایل"
            className="border-t border-brand-line pb-3"
          >
            {isPending && (
              <p className="py-3 text-sm text-brand-muted">در حال دریافت منو...</p>
            )}

            {isError && (
              <p className="py-3 text-sm text-brand-muted">
                در حال حاضر منو در دسترس نیست.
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
        )}
      </div>
    </div>
  );
}