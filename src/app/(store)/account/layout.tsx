import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  LayoutDashboard,
  Package,
  Heart,
  MapPin,
  UserRound,
  Bell,
} from "lucide-react";

const accountLinks = [
  {
    label: "نمای کلی حساب",
    href: "/account",
    icon: LayoutDashboard,
  },
  {
    label: "سفارش‌های من",
    href: "/account/orders",
    icon: Package,
  },
  {
    label: "علاقه‌مندی‌ها",
    href: "/wishlist",
    icon: Heart,
  },
  {
    label: "نشانی‌های من",
    href: "/account/addresses",
    icon: MapPin,
  },
  {
    label: "اطلاعات شخصی",
    href: "/account/profile",
    icon: UserRound,
  },
  {
    label: "تنظیمات اعلان‌ها",
    href: "/account/notifications",
    icon: Bell,
  },
];

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=%2Faccount");
  }

  return (
    <section
      dir="rtl"
      className="min-h-[70vh] bg-brand-cream px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="mb-8">
          <p className="mb-2 text-xs tracking-[0.2em] text-brand-rose-gold">
            GEMMA · MY ACCOUNT
          </p>
          <h1 className="text-2xl font-semibold text-brand-brown sm:text-3xl">
            حساب کاربری من
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            سلام {session.user.name || "دوست عزیز"}، به حساب کاربری خود خوش آمدید.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-brand-line bg-brand-ivory p-3">
            <nav aria-label="منوی حساب کاربری" className="space-y-1">
              {accountLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-brand-brown transition hover:bg-brand-cream hover:text-brand-rose-gold"
                  >
                    <Icon className="size-[18px]" strokeWidth={1.7} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </section>
  );
}
