import Link from "next/link";

export function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="GEMMA - صفحه اصلی"
      className="group flex min-w-0 flex-col items-center justify-center"
    >
      <span className="font-serif text-[1.8rem] font-medium leading-none tracking-[0.2em] text-brand-rose-gold transition-opacity group-hover:opacity-80 sm:text-4xl">
        GEMMA
      </span>
      <span className="mt-2 whitespace-nowrap text-[0.5rem] tracking-[0.22em] text-brand-muted sm:text-[0.6rem]">
        ELEGANCE IN EVERY DETAIL
      </span>
    </Link>
  );
}