import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const quickLinks = [
  { label: "صفحه اصلی", href: "/" },
  { label: "دسته‌بندی محصولات", href: "/#categories" },
  { label: "تازه‌ترین محصولات", href: "/#new-arrivals" },
  { label: "داستان GEMMA", href: "/#about" },
];

const accountLinks = [
  { label: "ورود به حساب کاربری", href: "/login" },
  { label: "ساخت حساب کاربری", href: "/register" },
];

export function StoreFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-brand-line bg-brand-ivory">
      <div className="mx-auto max-w-[var(--content-max-width)] px-4 pb-6 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-16">
          <div>
            <Link
              href="/"
              className="inline-block font-serif text-3xl tracking-[0.18em] text-brand-rose-gold"
            >
              GEMMA
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-8 text-muted-foreground">
              GEMMA همراه شما در انتخاب اکسسوری‌هایی ظریف و ماندگار؛
              برای زیبایی در جزئیات و ساختن استایلی با امضای شخصی شما.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              دسترسی سریع
            </h2>

            <ul className="mt-5 space-y-4">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand-rose-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              حساب کاربری
            </h2>

            <ul className="mt-5 space-y-4">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand-rose-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-9 bg-brand-line" />

        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-right">
          <p className="text-xs leading-6 text-brand-muted">
            تمامی حقوق این وب‌سایت متعلق به GEMMA است.
          </p>

          <p dir="ltr" className="text-xs text-brand-muted">
            © {currentYear} GEMMA
          </p>
        </div>
      </div>
    </footer>
  );
}