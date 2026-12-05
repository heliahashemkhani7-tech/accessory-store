import Link from "next/link";
import { SectionHeading } from "./section-heading";
import { ProductCard } from "./product-card";
import type { storefrontModule } from "@/features/storefront/storefront.module";

type HomepageData = Awaited<
  ReturnType<typeof storefrontModule.getHomepageData.execute>
>;

type NewArrivalsSectionProps = {
  products: HomepageData["products"];
};

export function NewArrivalsSection({ products }: NewArrivalsSectionProps) {
  if (products.length === 0) return null;

  return (
    <section id="new-arrivals" className="bg-brand-ivory px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <SectionHeading
          eyebrow="تازه‌های GEMMA"
          title="تازه‌ترین محصولات"
          description="جدیدترین انتخاب‌ها برای کامل کردن استایل شما"
        />

        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-olive px-8 text-sm font-medium text-brand-olive transition-colors hover:bg-brand-olive hover:text-brand-ivory"
          >
            مشاهده همه محصولات
            <span aria-hidden="true" className="mr-3">←</span>
          </Link>
        </div>
      </div>
    </section>
  );
}