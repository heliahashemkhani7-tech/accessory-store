import Link from "next/link";
import type { CSSProperties } from "react";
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
  const promotionalBanners = banners.slice(1);

  if (promotionalBanners.length === 0) return null;

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <div className="grid gap-5 md:grid-cols-2">
          {promotionalBanners.map((banner, index) => {
            const imageStyle: CSSProperties | undefined = banner.image
              ? {
                  backgroundImage: `url("${banner.image}")`,
                  backgroundPosition: "center",
                  backgroundSize: "cover",
                }
              : undefined;

            const content = (
              <div
                style={imageStyle}
                className={`relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-3xl border border-brand-line p-7 transition-all duration-300 hover:border-brand-rose-gold/50 hover:shadow-card sm:min-h-[320px] sm:p-9 ${
                  banner.image ? "bg-cover bg-center" : "bg-brand-ivory"
                }`}
              >
                {banner.image ? (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                ) : null}

                <div className="relative z-10">
                  <span
                    className={`mb-5 block text-xs font-medium ${
                      banner.image ? "text-white/80" : "text-brand-rose-gold"
                    }`}
                  >
                    پیشنهاد ویژه {String(index + 1).padStart(2, "0")}
                  </span>

                  {banner.title ? (
                    <h2
                      className={`text-xl font-semibold leading-9 sm:text-2xl ${
                        banner.image ? "text-white" : "text-brand-brown"
                      }`}
                    >
                      {banner.title}
                    </h2>
                  ) : null}

                  {banner.subtitle ? (
                    <p
                      className={`mt-3 text-sm leading-8 ${
                        banner.image ? "text-white/85" : "text-brand-muted"
                      }`}
                    >
                      {banner.subtitle}
                    </p>
                  ) : null}

                  {banner.link ? (
                    <span
                      className={`mt-7 inline-flex items-center gap-2 text-sm font-medium ${
                        banner.image ? "text-white" : "text-brand-olive"
                      }`}
                    >
                      مشاهده بیشتر
                      <span aria-hidden="true">←</span>
                    </span>
                  ) : null}
                </div>
              </div>
            );

            return banner.link ? (
              <Link key={banner.id} href={banner.link} className="block h-full">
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
