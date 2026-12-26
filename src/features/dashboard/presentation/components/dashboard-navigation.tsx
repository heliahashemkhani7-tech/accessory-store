"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const dashboardGroups = [
  {
    label: "فروش",
    items: [
      { href: "/dashboard/orders", label: "سفارش‌ها" },
      { href: "/dashboard/returns", label: "مرجوعی کالا" },
      { href: "/dashboard/reports", label: "گزارش فروش" },
      { href: "/dashboard/discounts", label: "تخفیف‌ها" },
      { href: "/dashboard/shipping-methods", label: "روش‌های ارسال" },
    ],
  },
  {
    label: "کاتالوگ",
    items: [
      { href: "/dashboard/products", label: "محصولات" },
      { href: "/dashboard/categories", label: "دسته‌بندی‌ها" },
      { href: "/dashboard/attributes", label: "ویژگی‌ها" },
      { href: "/dashboard/brands", label: "برندها" },
      { href: "/dashboard/inventory", label: "موجودی انبار" },
    ],
  },
  {
    label: "محتوا",
    items: [
      { href: "/dashboard/banners", label: "بنرها" },
      { href: "/dashboard/blog", label: "وبلاگ" },
      { href: "/dashboard/blog/comments", label: "نظرات وبلاگ" },
      { href: "/dashboard/reviews", label: "نظرات محصولات" },
      { href: "/dashboard/review-reports", label: "گزارش تخلف نظرات" },
      { href: "/dashboard/blog/tags", label: "برچسب‌های وبلاگ" },
      { href: "/dashboard/media", label: "مدیریت رسانه‌ها" },
    ],
  },
  {
    label: "مشتریان",
    items: [
      { href: "/dashboard/users", label: "کاربران" },
      { href: "/dashboard/contact-messages", label: "پیام‌های تماس" },
    ],
  },
  {
    label: "مدیریت",
    items: [
      { href: "/dashboard/settings", label: "تنظیمات سایت" },
    ],
  },
  {
    label: "ارتباطات",
    items: [
      { href: "/dashboard/notifications", label: "ارسال اعلان" },
    ],
  },
];

export function DashboardNavigation() {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenGroup(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="ناوبری پنل مدیریت"
      className="relative z-30 border-b bg-background"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-3 sm:px-6">
        <Link
          href="/dashboard"
          onClick={() => setOpenGroup(null)}
          aria-current={pathname === "/dashboard" ? "page" : undefined}
          className="rounded-lg px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          نمای کلی
        </Link>

        {dashboardGroups.map((group, index) => {
          const isOpen = openGroup === group.label;
          const isActive = group.items.some(
            (item) =>
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`),
          );
          const menuId = `dashboard-menu-${index}`;

          return (
            <div
              key={group.label}
              className="relative"
              onMouseEnter={() => setOpenGroup(group.label)}
              onMouseLeave={() => setOpenGroup(null)}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-controls={menuId}
                onClick={() => setOpenGroup(group.label)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive || isOpen
                    ? "border-primary/40 bg-muted text-foreground"
                    : "border-border/60 text-muted-foreground hover:border-primary/40 hover:bg-muted hover:text-foreground"
                }`}
              >
                {group.label}
                <span
                  className={`text-xs transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              {isOpen && (
                <div
                  id={menuId}
                  className="absolute right-0 top-full z-50 mt-0 min-w-48 rounded-xl border border-border/70 bg-background p-2 shadow-lg"
                >
                  {group.items.map((item) => {
                    const itemIsActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenGroup(null)}
                        aria-current={itemIsActive ? "page" : undefined}
                        className={`block rounded-lg px-4 py-2.5 text-sm transition-colors ${
                          itemIsActive
                            ? "bg-muted font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}

