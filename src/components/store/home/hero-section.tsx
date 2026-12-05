import Link from "next/link";
import type { storefrontModule } from "@/features/storefront/storefront.module";

type HomepageData = Awaited<
  ReturnType<typeof storefrontModule.getHomepageData.execute>
>;

type HeroSectionProps = {
  banner: HomepageData["banners"][number] | undefined;
};

export function HeroSection({ banner }: HeroSectionProps) {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <div className="relative mx-auto flex min-h-[360px] max-w-[var(--content-max-width)] items-center overflow-hidden rounded-[2rem] border border-brand-line bg-brand-ivory px-7 py-16 sm:min-h-[420px] sm:px-14 lg:px-20">
        <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full border border-brand-rose-gold/20" />
        <div className="absolute -bottom-36 -left-10 h-80 w-80 rounded-full border border-brand-rose-gold/20" />

        <div className="relative z-10 max-w-2xl text-right">
          <p className="mb-5 text-xs font-medium tracking-[0.2em] text-brand-rose-gold sm:text-sm">
            GEMMA · ظرافتی برای همیشه
          </p>

          <h1 className="text-3xl font-semibold leading-[1.8] text-brand-brown sm:text-5xl sm:leading-[1.6]">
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
            <span aria-hidden="true" className="mr-3">←</span>
          </Link>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-8 hidden font-serif text-6xl tracking-[0.2em] text-brand-rose-gold/20 lg:block"
        >
          GEMMA
        </div>
      </div>
    </section>
  );
}