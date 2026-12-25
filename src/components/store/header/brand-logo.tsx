import Link from "next/link";

type BrandLogoProps = {
  name?: string;
  logo?: string;
};

export function BrandLogo({ name, logo }: BrandLogoProps) {
  const brandName = name?.trim() || "GEMMA";

  return (
    <Link
      href="/"
      aria-label={`${brandName} - صفحه اصلی`}
      className="group flex min-w-0 flex-col items-center justify-center"
    >
      {logo?.trim() ? (
        <img
          src={logo}
          alt={brandName}
          className="max-h-14 max-w-36 object-contain sm:max-h-16"
        />
      ) : (
        <span className="font-serif text-[1.9rem] font-medium leading-none tracking-[0.22em] text-brand-rose-gold transition-all duration-300 group-hover:tracking-[0.25em] group-hover:opacity-80 sm:text-4xl">
          {brandName}
        </span>
      )}
      <span className="mt-2 whitespace-nowrap text-[0.5rem] tracking-[0.24em] text-brand-muted transition-colors duration-300 group-hover:text-brand-rose-gold sm:text-[0.6rem]">
        ظرافت در تمام جزئیات
      </span>
    </Link>
  );
}