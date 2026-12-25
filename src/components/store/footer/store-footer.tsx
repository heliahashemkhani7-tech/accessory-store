import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const quickLinks = [
  { label: "صفحه اصلی", href: "/" },
  { label: "دسته‌بندی محصولات", href: "/#categories" },
  { label: "تازه‌ترین محصولات", href: "/#new-arrivals" },
  { label: "درباره ما", href: "/about" },
];

const accountLinks = [
  { label: "ورود به حساب کاربری", href: "/login" },
  { label: "ساخت حساب کاربری", href: "/register" },
];

type StoreFooterProps = {
  settings: Record<string, string>;
};

export function StoreFooter({ settings }: StoreFooterProps) {
  const currentYear = new Date().getFullYear();
  const storeName = settings["store.name"]?.trim() || "GEMMA";
  const description =
    settings["store.description"]?.trim() ||
    "GEMMA همراه شما در انتخاب اکسسوری‌های ظریف و ماندگار؛ برای زیبایی در جزئیات و خلق استایلی با امضای شخصی شما.";

  const contacts = [
    {
      label: "تلفن",
      value: settings["contact.phone"],
      href: settings["contact.phone"]
        ? `tel:${settings["contact.phone"]}`
        : undefined,
    },
    {
      label: "ایمیل",
      value: settings["contact.email"],
      href: settings["contact.email"]
        ? `mailto:${settings["contact.email"]}`
        : undefined,
    },
  ];

  const socials = [
    { label: "اینستاگرام", value: settings["social.instagram"] },
    { label: "تلگرام", value: settings["social.telegram"] },
    { label: "واتساپ", value: settings["social.whatsapp"] },
  ].filter((item) => item.value?.trim());

  return (
    <footer className="mt-auto border-t border-brand-line bg-brand-ivory">
      <div className="mx-auto max-w-[var(--content-max-width)] px-4 pb-6 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-16">
          <div>
            <Link
              href="/"
              className="inline-block font-serif text-3xl tracking-[0.18em] text-brand-rose-gold"
            >
              {storeName}
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-8 text-muted-foreground">
              {description}
            </p>

            {(contacts.some((item) => item.value?.trim()) ||
              settings["contact.address"]?.trim() ||
              socials.length > 0) && (
              <div className="mt-5 space-y-3 text-sm text-muted-foreground">
                {contacts.map(
                  (item) =>
                    item.value?.trim() && (
                      <p key={item.label}>
                        {item.label}:{" "}
                        {item.href ? (
                          <a href={item.href} dir="ltr" className="hover:text-brand-rose-gold">
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </p>
                    ),
                )}

                {settings["contact.address"]?.trim() && (
                  <p>آدرس: {settings["contact.address"]}</p>
                )}

                {socials.length > 0 && (
                  <div className="flex flex-wrap gap-4 pt-1">
                    {socials.map((item) => (
                      <a
                        key={item.label}
                        href={item.value}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="hover:text-brand-rose-gold"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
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
            تمامی حقوق این وب‌سایت متعلق به {storeName} است.
          </p>

          <p dir="ltr" className="text-xs text-brand-muted">
            © {currentYear} {storeName}
          </p>
        </div>
      </div>
    </footer>
  );
}