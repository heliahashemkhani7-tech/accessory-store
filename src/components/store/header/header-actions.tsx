import Link from "next/link";
import {
  Heart,
  Search,
  ShoppingBag,
  UserRound,
} from "lucide-react";

type HeaderActionsProps = {
  isAuthenticated: boolean;
};

export function HeaderActions({
  isAuthenticated,
}: HeaderActionsProps) {
  return (
    <div className="flex items-center justify-end gap-3 text-brand-brown sm:gap-5">
      <form
        action="/products"
        method="GET"
        className="hidden items-center gap-2 rounded-full border border-brand-line bg-background px-3 py-2 transition-colors focus-within:border-brand-gold lg:flex"
      >
        <input
          type="search"
          name="search"
          placeholder="جست‌وجو در GEMMA..."
          aria-label="جست‌وجوی محصولات"
          className="w-36 bg-transparent text-xs outline-none placeholder:text-muted-foreground xl:w-44"
        />

        <button
          type="submit"
          aria-label="جست‌وجو"
          className="text-brand-muted transition-colors hover:text-brand-rose-gold"
        >
          <Search className="size-4" />
        </button>
      </form>

      <Link
        href={isAuthenticated ? "/dashboard" : "/login"}
        aria-label="حساب کاربری"
        className="transition-colors hover:text-brand-rose-gold"
      >
        <UserRound className="size-5" strokeWidth={1.6} />
      </Link>

      <Link
        href="/wishlist"
        aria-label="علاقه‌مندی‌ها"
        className="transition-colors hover:text-brand-rose-gold"
      >
        <Heart className="size-5" strokeWidth={1.6} />
      </Link>

      <Link
        href="/cart"
        aria-label="سبد خرید"
        className="transition-colors hover:text-brand-rose-gold"
      >
        <ShoppingBag className="size-5" strokeWidth={1.6} />
      </Link>
    </div>
  );
}