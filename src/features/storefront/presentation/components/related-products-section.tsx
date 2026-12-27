"use client";

import { ProductCard } from "@/components/store/home/product-card";
import { SectionHeading } from "@/components/store/home/section-heading";
import { useStorefrontProducts } from "../hooks/use-storefront-products";

type RelatedProductsSectionProps = {
  currentProductId: string;
  categorySlug: string;
  isAuthenticated: boolean;
};

export function RelatedProductsSection({
  currentProductId,
  categorySlug,
  isAuthenticated,
}: RelatedProductsSectionProps) {
  const productsQuery = useStorefrontProducts({
    category: categorySlug,
    inStock: true,
    sortBy: "newest",
    page: 1,
    limit: 8,
  });

  const products = (productsQuery.data?.items ?? [])
    .filter(
      (product) =>
        product.id !== currentProductId && product.inStock,
    )
    .slice(0, 4);

  if (products.length === 0) return null;

  return (
    <section className="mt-12 border-t border-brand-line/70 pt-10">
      <SectionHeading
        eyebrow="YOU MAY ALSO LIKE"
        title="محصولات مشابه و مرتبط"
        description="محصولات دیگری از همین دسته‌بندی که شاید بپسندید."
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {products.map((relatedProduct) => (
          <ProductCard
            key={relatedProduct.id}
            product={relatedProduct}
            showActions={false}
            isAuthenticated={isAuthenticated}
          />
        ))}
      </div>
    </section>
  );
}