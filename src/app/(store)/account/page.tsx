import Link from "next/link";
import { SignOutButton } from "@/features/identity/presentation/components/sign-out-button";
import {
  Package,
  Heart,
  MapPin,
  UserRound,
  Bell,
  ArrowLeft,
} from "lucide-react";

const shortcuts = [
  {
    title: "سفارش‌های من",
    description: "مشاهده وضعیت و جزئیات سفارش‌ها",
    href: "/account/orders",
    icon: Package,
  },
  {
    title: "علاقه‌مندی‌ها",
    description: "محصولاتی که ذخیره کرده‌اید",
    href: "/wishlist",
    icon: Heart,
  },
  {
    title: "نشانی‌های من",
    description: "مدیریت نشانی‌های ارسال",
    href: "/account/addresses",
    icon: MapPin,
  },
  {
    title: "اطلاعات شخصی",
    description: "مشاهده و ویرایش اطلاعات حساب",
    href: "/account/profile",
    icon: UserRound,
  },
  {
    title: "تنظیمات اعلان‌ها",
    description: "مدیریت اعلان‌های سفارش، پرداخت و تخفیف",
    href: "/account/notifications",
    icon: Bell,
  },
];

export default function AccountPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-brand-line bg-brand-ivory p-6 sm:p-8">
        <p className="text-xs tracking-[0.18em] text-brand-rose-gold">
          YOUR GEMMA EXPERIENCE
        </p>
        <h2 className="mt-3 text-xl font-semibold text-brand-brown sm:text-2xl">
          همه چیز درباره خریدهای شما، یک‌جا
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-brand-muted">
          از این بخش می‌توانید سفارش‌ها، نشانی‌ها و محصولات مورد علاقه‌تان را
          مدیریت کنید و به اطلاعات حساب خود دسترسی داشته باشید.
        </p>
        <Link
          href="/account/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-olive px-6 py-3 text-sm text-brand-ivory transition hover:bg-brand-olive-hover"
        >
          مشاهده سفارش‌ها
          <ArrowLeft className="size-4" />
        </Link>
        <div className="mt-4">
          <SignOutButton />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-brand-brown">
          دسترسی سریع
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {shortcuts.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start gap-4 rounded-2xl border border-brand-line bg-brand-ivory p-5 transition hover:-translate-y-0.5 hover:border-brand-rose-gold/60 hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-rose-gold">
                  <Icon className="size-5" strokeWidth={1.7} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-brand-brown">
                    {item.title}
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-brand-muted">
                    {item.description}
                  </span>
                </span>

                <ArrowLeft className="mt-1 size-4 shrink-0 text-brand-muted transition group-hover:-translate-x-1 group-hover:text-brand-rose-gold" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
