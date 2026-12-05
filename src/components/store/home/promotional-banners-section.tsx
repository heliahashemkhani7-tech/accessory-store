import Link from "next/link";
import type { storefrontModule } from "@/features/storefront/storefront.module";

type HomepageData = Awaited<
  ReturnType<typeof storefrontModule.getHomepageData.execute>
>;

type PromotionalBannersSectionProps = {
  banners: HomepageData["banners"];
};

export function PromotionalBannersSection({
  banners,
}: PromotionalBannersSectionProps) {
  const promotionalBanners = banners
    .slice(1)
    .filter((banner) => banner.title || banner.subtitle);

  if (promotionalBanners.length === 0) return null;

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="grid gap-5 md:grid-cols-2">
          {promotionalBanners.map((banner, index) => {
            const content = (
              <div className="flex h-full min-h-52 flex-col justify-between rounded-3xl border border-brand-line bg-brand-ivory p-7 transition-all duration-300 hover:border-brand-rose-gold/50 hover:shadow-card sm:p-9">
                <div>
                  <span className="mb-5 block text-xs font-medium text-brand-rose-gold">
                    پیشنهاد ویژه {String(index + 1).padStart(2, "0")}
                  </span>

                  {banner.title ? (
                    <h2 className="text-xl font-semibold leading-9 text-brand-brown sm:text-2xl">
                      {banner.title}
                    </h2>
                  ) : null}

                  {banner.subtitle ? (
                    <p className="mt-3 text-sm leading-8 text-brand-muted">
                      {banner.subtitle}
                    </p>
                  ) : null}
                </div>

                {banner.link ? (
                  <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-brand-olive">
                    مشاهده بیشتر
                    <span aria-hidden="true">←</span>
                  </span>
                ) : null}
              </div>
            );

            return banner.link ? (
              <Link
                key={banner.id}
                href={banner.link}
                className="block h-full"
              >
                {content}
              </Link>
            ) : (
              <article key={banner.id}>{content}</article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
