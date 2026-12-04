import Link from "next/link";

export function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="GEMMA - صفحه اصلی"
      className="group flex flex-col items-center justify-center"
    >
      <span className="font-serif text-3xl font-semibold tracking-[0.18em] text-brand-rose-gold transition-opacity group-hover:opacity-80 sm:text-4xl">
        GEMMA
      </span>

      <span className="mt-0.5 text-[0.55rem] tracking-[0.25em] text-brand-muted">
        ELEGANCE IN EVERY DETAIL
      </span>
    </Link>
  );
}