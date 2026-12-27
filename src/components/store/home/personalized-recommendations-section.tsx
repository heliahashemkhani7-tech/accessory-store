"use client";

import { ProductCard } from "./product-card";
import { SectionHeading } from "./section-heading";
import { usePersonalizedRecommendations } from "@/features/storefront/presentation/hooks/use-personalized-recommendations";

export function PersonalizedRecommendationsSection() {
  const { data: products = [], isLoading } =
    usePersonalizedRecommendations();

  if (isLoading || products.length === 0) return null;

  return (
    <section className="bg-brand-cream px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[var(--content-max-width)]">
        <SectionHeading
          eyebrow="GEMMA PICKS"
          title="پیشنهادهایی برای سلیقه شما"
          description="انتخاب‌هایی بر اساس محصولاتی که می‌پسندید."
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
