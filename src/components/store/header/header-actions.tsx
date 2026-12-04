import Link from "next/link";
import { Heart, ShoppingBag, UserRound } from "lucide-react";

type HeaderActionsProps = {
  isAuthenticated: boolean;
};

const iconLinkClass =
  "inline-flex size-10 items-center justify-center rounded-full text-brand-brown transition-colors hover:bg-brand-muted-surface hover:text-brand-rose-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function HeaderActions({ isAuthenticated }: HeaderActionsProps) {
  return (
    <nav aria-label="دسترسی‌های کاربری" className="flex items-center justify-end gap-1 sm:gap-2">
      <Link
        href={isAuthenticated ? "/dashboard" : "/login"}
        aria-label="حساب کاربری"
        title="حساب کاربری"
        className={iconLinkClass}
      >
        <UserRound className="size-5" strokeWidth={1.6} />
      </Link>

      <Link
        href="/wishlist"
        aria-label="علاقه‌مندی‌ها"
        title="علاقه‌مندی‌ها"
        className={iconLinkClass}
      >
        <Heart className="size-5" strokeWidth={1.6} />
      </Link>

      <Link
        href="/cart"
        aria-label="سبد خرید"
        title="سبد خرید"
        className={iconLinkClass}
      >
        <ShoppingBag className="size-5" strokeWidth={1.6} />
      </Link>
    </nav>
  );
}