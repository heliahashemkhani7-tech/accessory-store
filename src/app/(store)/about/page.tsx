import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { pageModule } from "@/features/content/page.module";
import { AppError } from "@/shared/errors/app-error";

async function getAboutPage() {
  try {
    return await pageModule.getPublishedBySlug("about");
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }

    throw error;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  try {
    const page = await pageModule.getPublishedBySlug("about");

    return {
      title: page.metaTitle || page.title,
      description: page.metaDescription || undefined,
    };
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      return { title: "درباره ما | GEMMA" };
    }

    throw error;
  }
}

export default async function AboutPage() {
  const page = await getAboutPage();

  const paragraphs = page.content
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const introduction = paragraphs[0] ?? "";
  const storyParagraphs = paragraphs.slice(1);

  const values = [
    {
      number: "01",
      title: "ظرافت در جزئیات",
      description:
        "گاهی یک انتخاب کوچک، تمام حال‌وهوای استایل شما را تغییر می‌دهد.",
    },
    {
      number: "02",
      title: "زیبایی در سادگی",
      description:
        "زیبایی را در هماهنگی، سادگی و انتخاب‌هایی می‌بینیم که به سلیقه شما نزدیک‌اند.",
    },
    {
      number: "03",
      title: "انتخاب با سلیقه شما",
      description:
        "هر جزئیات فرصتی است برای بیان سبک شخصی و چیزی که شما را متمایز می‌کند.",
    },
  ];

  return (
    <article dir="rtl" className="overflow-hidden bg-background">
      <section className="bg-brand-ivory px-4 py-6 sm:px-6 sm:py-8 lg:py-12">
        <div className="mx-auto grid max-w-7xl items-center gap-6 sm:gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="order-1 text-center lg:order-1 lg:text-right">
            <p className="text-xs font-medium tracking-[0.35em] text-brand-rose-gold">
              دنیای GEMMA
            </p>

            <h1 className="mt-4 text-3xl font-semibold leading-[1.7] text-foreground sm:text-4xl lg:text-5xl">
              {page.title}
            </h1>

            <div className="mx-auto mt-4 h-px w-20 bg-brand-rose-gold lg:mx-0" />

            <p className="mt-4 text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
              ظرافت، در انتخاب‌های شماست.
              <br />
              زیبایی را در جزئیاتی می‌بینیم که استایل شما را کامل می‌کنند.
            </p>

            <div className="mt-6 flex items-center justify-center gap-4 lg:justify-start">
              <span className="h-px w-10 bg-brand-rose-gold/60" />
              <span className="font-serif text-xl tracking-[0.25em] text-brand-rose-gold">
                GEMMA
              </span>
            </div>
          </div>

          <div className="order-2 lg:order-2">
            <div className="relative mx-auto aspect-[3/2] max-w-xl overflow-hidden rounded-[2rem] bg-brand-muted-surface shadow-xl shadow-brand-rose-gold/10">
              <Image
                src="/images/about-gemma.png"
                alt="تصویری از دنیای ظریف و لوکس GEMMA"
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-4 rounded-[1.5rem] border border-white/40" />
            </div>
            <p className="mt-4 text-center text-[10px] tracking-[0.3em] text-brand-muted">
              ظرافت در تمام جزئیات
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl">
          <div>
            <p className="text-xs font-medium tracking-[0.3em] text-brand-rose-gold">
              داستان ما
            </p>
            <h2 className="mt-5 text-2xl font-semibold leading-relaxed text-foreground sm:text-3xl">
              داستانی از سادگی، ظرافت و سلیقه
            </h2>
            <div className="mt-6 h-px w-16 bg-brand-rose-gold" />
          </div>

          <div className="space-y-6 text-justify text-sm leading-9 text-muted-foreground sm:text-base sm:leading-10">
            {introduction ? (
              <p className="text-base font-medium leading-10 text-foreground sm:text-lg">
                {introduction}
              </p>
            ) : null}

            {storyParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-ivory px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-[0.3em] text-brand-rose-gold">
              فلسفه GEMMA
            </p>
            <h2 className="mt-5 text-2xl font-semibold leading-relaxed text-foreground sm:text-3xl">
              زیبایی، در ظرافت جزئیات است
            </h2>
            <p className="mt-4 text-sm leading-8 text-muted-foreground">
              نگاهی به ارزش‌هایی که دنیای GEMMA را شکل می‌دهند.
            </p>
          </div>

          <div className="mt-12 grid max-w-4xl gap-8">
            {values.map((value) => (
              <div key={value.number} className="px-2 py-3">
                <span className="font-serif text-3xl text-brand-rose-gold">
                  {value.number}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {value.title}
                </h3>
                <p className="mt-4 text-sm leading-8 text-muted-foreground">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="font-serif text-2xl tracking-[0.3em] text-brand-rose-gold">
          GEMMA
        </p>
        <h2 className="mx-auto mt-6 max-w-2xl text-2xl font-semibold leading-relaxed text-foreground sm:text-3xl">
          جزئیات کوچک، تفاوت‌های بزرگ می‌سازند.
        </h2>
        <p className="mt-4 text-sm leading-8 text-muted-foreground">
          انتخاب بعدی‌تان را در دنیای GEMMA پیدا کنید.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-brand-rose-gold px-9 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-rose-gold/20"
        >
          مشاهده محصولات
        </Link>
      </section>
    </article>
  );
}
