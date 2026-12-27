"use client";

import { useRecentlyViewedProducts } from "@/features/storefront/presentation/hooks/use-recently-viewed-products";
import { ProductCard } from "./product-card";
import { SectionHeading } from "./section-heading";

export function RecentlyViewedSection() {
  const products = useRecentlyViewedProducts();

  if (products.length === 0) return null;

  return (
    <section className="bg-brand-cream px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <SectionHeading
          eyebrow="GEMMA PICKS"
          title="محصولات اخیراً مشاهده‌شده"
          description="محصولاتی که اخیراً به آن‌ها سر زده‌اید."
        />

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}