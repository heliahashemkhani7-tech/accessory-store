import Link from "next/link";
import type { CSSProperties } from "react";
import type { storefrontModule } from "@/features/storefront/storefront.module";

type HomepageData = Awaited<
  ReturnType<typeof storefrontModule.getHomepageData.execute>
>;

type HeroSectionProps = {
  banner: HomepageData["banners"][number] | undefined;
};

export function HeroSection({ banner }: HeroSectionProps) {
  const imageStyle: CSSProperties | undefined = banner?.image
    ? {
        backgroundImage: `url("${banner.image}")`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }
    : undefined;

  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <div
        dir="rtl"
        className="relative mx-auto flex min-h-[360px] max-w-[var(--content-max-width)] flex-col overflow-hidden rounded-[2rem] border border-brand-line bg-brand-ivory sm:rounded-[2.5rem] lg:min-h-[460px] lg:flex-row lg:items-center"
      >
        <div className="relative z-10 w-full px-7 py-12 text-right sm:px-12 sm:py-16 lg:w-[54%] lg:py-20 lg:pr-16 xl:pr-20">
          <p className="mb-5 text-xs font-medium tracking-[0.2em] text-brand-rose-gold sm:text-sm">
            GEMMA · ظرافتی برای همیشه
          </p>

          <h1 className="text-3xl font-semibold leading-[1.8] text-brand-brown sm:text-4xl lg:text-5xl lg:leading-[1.6]">
            {banner?.title ?? "زیبایی، در ظرافت جزئیات است"}
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-8 text-brand-muted sm:text-base">
            {banner?.subtitle ??
              "اکسسوری‌هایی برای درخشش سلیقه شخصی شما؛ ساده، ظریف و ماندگار."}
          </p>

          <Link
            href={banner?.link || "/products"}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-brand-olive px-8 text-sm font-medium text-brand-ivory transition-colors hover:bg-brand-olive-hover"
          >
            مشاهده محصولات
            <span aria-hidden="true" className="mr-3">
              ←
            </span>
          </Link>
        </div>

        <div
          role={banner?.image ? "img" : undefined}
          aria-label={banner?.title ?? "تصویر بنر اصلی GEMMA"}
          style={imageStyle}
          className={`relative min-h-[230px] w-full bg-brand-ivory sm:min-h-[300px] lg:absolute lg:inset-y-0 lg:left-0 lg:min-h-0 lg:w-[46%] ${
            banner?.image
              ? "bg-cover bg-center"
              : "bg-[radial-gradient(circle_at_center,var(--color-brand-rose-gold)/15,transparent_65%)]"
          }`}
        >
          {banner?.image ? (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-brand-ivory/70 lg:to-brand-ivory" />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center font-serif text-5xl tracking-[0.2em] text-brand-rose-gold/30 sm:text-7xl"
            >
              GEMMA
            </div>
          )}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 hidden h-72 w-72 rounded-full border border-brand-rose-gold/20 lg:block"
        />
      </div>
    </section>
  );
}
