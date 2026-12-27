"use client";

import { ProductCard } from "@/components/store/home/product-card";
import { SectionHeading } from "@/components/store/home/section-heading";
import { useStorefrontProducts } from "../hooks/use-storefront-products";

type ComplementaryProductsSectionProps = {
  currentProductId: string;
  categorySlug: string;
  isAuthenticated: boolean;
};

const complementaryCategoryMap: Record<string, string> = {
  bags: "sunglasses",
  "daily-bags": "sunglasses",
  "shoulder-bags": "sunglasses",
  "bags/char": "sunglasses",

  watches: "chain-bracelets",
  "classic-watches": "chain-bracelets",
  "fashion-watches": "chain-bracelets",

  bracelets: "fashion-watches",
  "delicate-bracelets": "fashion-watches",
  "chain-bracelets": "fashion-watches",

  necklaces: "hoop-earrings",
  "chain-necklaces": "hoop-earrings",
  "pendant-necklaces": "hoop-earrings",

  earrings: "pendant-necklaces",
  "stud-earrings": "pendant-necklaces",
  "hoop-earrings": "pendant-necklaces",

  glasses: "daily-bags",
  sunglasses: "daily-bags",
  "optical-glasses": "shoulder-bags",

  "hair-accessories": "hoop-earrings",
  "hair-clips": "hoop-earrings",
  headbands: "hoop-earrings",
};

export function ComplementaryProductsSection(
  props: ComplementaryProductsSectionProps,
) {
  const complementaryCategory =
    complementaryCategoryMap[props.categorySlug];

  if (!complementaryCategory) return null;

  return (
    <ComplementaryProductsList
      {...props}
      complementaryCategory={complementaryCategory}
    />
  );
}

function ComplementaryProductsList({
  currentProductId,
  isAuthenticated,
  complementaryCategory,
}: ComplementaryProductsSectionProps & {
  complementaryCategory: string;
}) {
  const productsQuery = useStorefrontProducts({
    category: complementaryCategory,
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
        eyebrow="COMPLETE YOUR STYLE"
        title="محصولات مکمل و پیشنهادی"
        description="برای کامل‌تر شدن استایل شما، این محصولات را هم ببینید."
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            showActions={false}
            isAuthenticated={isAuthenticated}
          />
        ))}
      </div>
    </section>
  );
}

