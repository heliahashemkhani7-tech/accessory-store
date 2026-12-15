import Link from "next/link";

export function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="GEMMA - صفحه اصلی"
      className="group flex min-w-0 flex-col items-center justify-center"
    >
      <span className="font-serif text-[1.9rem] font-medium leading-none tracking-[0.22em] text-brand-rose-gold transition-all duration-300 group-hover:tracking-[0.25em] group-hover:opacity-80 sm:text-4xl">
        GEMMA
      </span>
      <span className="mt-2 whitespace-nowrap text-[0.5rem] tracking-[0.24em] text-brand-muted transition-colors duration-300 group-hover:text-brand-rose-gold sm:text-[0.6rem]">
        ظرافت در تمام جزئیات
      </span>
    </Link>
  );
}