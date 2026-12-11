"use client";

import Link from "next/link";
import { useRef } from "react";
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
  const sliderRef = useRef<HTMLDivElement>(null);
  const isSlider = promotionalBanners.length > 2;


  if (promotionalBanners.length === 0) return null;

  const moveSlider = (direction: "next" | "previous") => {
    const slider = sliderRef.current;
    if (!slider) return;

    const firstSlide = slider.firstElementChild as HTMLElement | null;
    if (!firstSlide) return;

    const step = firstSlide.getBoundingClientRect().width + 20;
    const maxScroll = slider.scrollWidth - slider.clientWidth;

    if (direction === "next") {
      if (slider.scrollLeft >= maxScroll - 4) {
        slider.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        slider.scrollBy({ left: step, behavior: "smooth" });
      }
    } else if (slider.scrollLeft <= 4) {
      slider.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      slider.scrollBy({ left: -step, behavior: "smooth" });
    }
  };

  const renderBanner = (
    banner: HomepageData["banners"][number],
    index: number,
  ) => {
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

        <div className="relative z-10" dir="rtl">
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
  };

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        {isSlider ? (
          <>
            <div
              ref={sliderRef}
              dir="ltr"
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {promotionalBanners.map((banner, index) => (
                <div
                  key={banner.id}
                  className="w-full flex-none snap-start md:w-[calc(50%-0.625rem)]"
                >
                  {renderBanner(banner, index)}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="حرکت به اسلاید بعدی"
                onClick={() => moveSlider("next")}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-line text-brand-brown transition-colors hover:border-brand-rose-gold hover:text-brand-rose-gold"
              >
                <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                aria-label="حرکت به اسلاید قبلی"
                onClick={() => moveSlider("previous")}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-line text-brand-brown transition-colors hover:border-brand-rose-gold hover:text-brand-rose-gold"
              >
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {promotionalBanners.map((banner, index) =>
              renderBanner(banner, index),
            )}
          </div>
        )}
      </div>
    </section>
  );
}