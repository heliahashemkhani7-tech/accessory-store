import Link from "next/link";

export function BrandStorySection() {
  return (
    <section id="about" className="bg-brand-muted-surface px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto grid max-w-[var(--content-max-width)] items-center gap-8 rounded-3xl border border-brand-line bg-brand-ivory px-7 py-10 sm:px-12 sm:py-14 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium tracking-[0.3em] text-brand-rose-gold">
            داستان ما
          </p>

          <h2 className="mt-4 text-2xl font-semibold leading-relaxed text-foreground sm:text-3xl">
            GEMMA؛ زیبایی در سادگی و ظرافت
          </h2>

          <p className="mt-5 text-sm leading-8 text-muted-foreground">
            ما باور داریم جزئیات کوچک، شخصیت استایل شما را می‌سازند.
            GEMMA برای انتخاب‌هایی شکل گرفته که با ظرافت، سادگی و سلیقه
            شخصی شما همراه می‌شوند.
          </p>

          <Link
            href="/about"
            className="mt-7 inline-flex items-center text-sm font-medium text-brand-olive transition-colors hover:text-brand-rose-gold"
          >
            بیشتر درباره ما
            <span aria-hidden="true" className="mr-2">←</span>
          </Link>
        </div>

        <div className="flex min-h-52 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-cream via-brand-beige to-brand-rose-gold-soft">
          <span className="font-serif text-5xl tracking-[0.2em] text-brand-rose-gold sm:text-6xl">
            GEMMA
          </span>
        </div>
      </div>
    </section>
  );
}