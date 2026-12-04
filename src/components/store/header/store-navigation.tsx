"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import {
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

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
    headers: {
      Accept: "application/json",
    },
  });

  if (response.status === 404) {
    return null;
  }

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
        className="flex items-center gap-1 py-3 text-sm text-brand-brown transition-colors hover:text-brand-rose-gold"
      >
        {item.title}

        {hasChildren && (
          <ChevronDown
            className="size-3.5 transition-transform group-hover:rotate-180"
            aria-hidden="true"
          />
        )}
      </Link>

      {hasChildren && (
        <ul className="invisible absolute right-0 top-full z-50 min-w-48 translate-y-2 rounded-lg border border-brand-line bg-card p-2 opacity-0 shadow-floating transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
          {item.children.map((child) => (
            <li key={child.id}>
              <Link
                href={child.url}
                className="block rounded-md px-4 py-2.5 text-sm text-brand-brown transition-colors hover:bg-brand-muted-surface hover:text-brand-rose-gold"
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

function MobileMenuItem({ item }: { item: MenuTreeItem }) {
  const hasChildren = item.children.length > 0;

  if (!hasChildren) {
    return (
      <Link
        href={item.url}
        className="block border-b border-brand-line py-3 text-sm text-brand-brown"
      >
        {item.title}
      </Link>
    );
  }

  return (
    <details className="border-b border-brand-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm text-brand-brown">
        {item.title}
        <ChevronDown className="size-4" aria-hidden="true" />
      </summary>

      <div className="pb-2 pr-4">
        <Link
          href={item.url}
          className="block py-2 text-sm text-brand-muted"
        >
          مشاهده همه
        </Link>

        {item.children.map((child) => (
          <Link
            key={child.id}
            href={child.url}
            className="block py-2 text-sm text-brand-brown"
          >
            {child.title}
          </Link>
        ))}
      </div>
    </details>
  );
}

export function StoreNavigation() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const { data: menu, isError } = useQuery({
    queryKey: ["store-menu", "header"],
    queryFn: getHeaderMenu,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const items = menu?.items ?? [];

  return (
    <>
      <nav
        aria-label="منوی اصلی فروشگاه"
        className="hidden border-t border-brand-line md:block"
      >
        <ul className="mx-auto flex max-w-[var(--content-max-width)] items-center justify-center gap-8 px-6">
          {items.map((item) => (
            <DesktopMenuItem key={item.id} item={item} />
          ))}
        </ul>
      </nav>

      <div className="flex items-center justify-between md:hidden">
        <button
          type="button"
          aria-label={isMobileOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={isMobileOpen}
          onClick={() => setIsMobileOpen((current) => !current)}
          className="rounded-md p-2 text-brand-brown transition-colors hover:bg-brand-muted-surface"
        >
          {isMobileOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>

        <Link
          href="/products"
          className="text-sm text-brand-brown"
        >
          مشاهده محصولات
        </Link>
      </div>

      {isMobileOpen && (
        <nav
          aria-label="منوی موبایل"
          className="absolute inset-x-0 top-full z-50 border-t border-brand-line bg-card px-5 py-3 shadow-floating md:hidden"
        >
          {items.map((item) => (
            <div key={item.id} onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) {
                setIsMobileOpen(false);
              }
            }}>
              <MobileMenuItem item={item} />
            </div>
          ))}

          {!menu && !isError && (
            <p className="py-3 text-sm text-muted-foreground">
              در حال دریافت منو...
            </p>
          )}

          {isError && (
            <p className="py-3 text-sm text-muted-foreground">
              در حال حاضر منو در دسترس نیست.
            </p>
          )}
        </nav>
      )}
    </>
  );
}