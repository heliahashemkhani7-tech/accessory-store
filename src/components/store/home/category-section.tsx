import Link from "next/link";
import { SectionHeading } from "./section-heading";
import type { storefrontModule } from "@/features/storefront/storefront.module";

type HomepageData = Awaited<
  ReturnType<typeof storefrontModule.getHomepageData.execute>
>;

type CategorySectionProps = {
  categories: HomepageData["categories"];
};

export function CategorySection({ categories }: CategorySectionProps) {
  if (categories.length === 0) return null;

  return (
    <section id="categories" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <SectionHeading
          eyebrow="دنیای GEMMA"
          title="دسته‌بندی محصولات"
          description="دنیایی از انتخاب‌های ظریف برای استایل و سلیقه شما"
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${encodeURIComponent(category.slug)}`}
              className="group flex min-h-32 items-center justify-between rounded-2xl border border-brand-line bg-brand-ivory p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-rose-gold/50 hover:shadow-card sm:min-h-40 sm:p-7"
            >
              <div>
                <span className="mb-3 block text-xs text-brand-rose-gold">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-semibold text-foreground transition-colors group-hover:text-brand-rose-gold">
                  {category.name}
                </h3>
                <span className="mt-3 inline-block text-xs text-brand-muted">
                  مشاهده محصولات
                </span>
              </div>

              <span className="text-lg text-brand-rose-gold transition-transform group-hover:-translate-x-1">
                ←
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}