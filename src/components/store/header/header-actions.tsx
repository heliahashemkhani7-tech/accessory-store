import Link from "next/link";
import { Heart, LayoutDashboard, ShoppingBag, UserRound } from "lucide-react";

import { NotificationBell } from "./notification-bell";

type HeaderActionsProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
};

const iconLinkClass =
  "inline-flex size-9 items-center justify-center rounded-full text-brand-brown transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-muted-surface hover:text-brand-rose-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-rose-gold sm:size-10";

export function HeaderActions({ isAuthenticated, isAdmin }: HeaderActionsProps) {
  return (
    <nav
      aria-label="دسترسی‌های کاربری"
      className="flex items-center justify-end gap-0.5 sm:gap-2"
    >
      <Link
        href={isAuthenticated ? "/account" : "/login"}
        aria-label="حساب کاربری"
        title="حساب کاربری"
        className={iconLinkClass}
      >
        <UserRound className="size-[1.15rem]" strokeWidth={1.6} />
      </Link>

      {isAdmin && (
        <Link
          href="/dashboard"
          aria-label="پنل مدیریت"
          title="پنل مدیریت"
          className={iconLinkClass}
        >
          <LayoutDashboard className="size-[1.15rem]" strokeWidth={1.6} />
        </Link>
      )}

      {isAuthenticated && <NotificationBell />}

      <Link
        href="/wishlist"
        aria-label="علاقه‌مندی‌ها"
        title="علاقه‌مندی‌ها"
        className={iconLinkClass}
      >
        <Heart className="size-[1.15rem]" strokeWidth={1.6} />
      </Link>

      <Link
        href="/cart"
        aria-label="سبد خرید"
        title="سبد خرید"
        className={`${iconLinkClass} bg-brand-muted-surface/70`}
      >
        <ShoppingBag className="size-[1.15rem]" strokeWidth={1.6} />
      </Link>
    </nav>
  );
}