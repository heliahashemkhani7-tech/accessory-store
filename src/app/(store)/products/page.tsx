import { Suspense } from "react";
import { StorefrontProductsPage } from "@/features/storefront/presentation/components/storefront-products-page";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[50vh] max-w-[var(--content-max-width)] px-4 py-16 text-center text-sm text-brand-muted">
          در حال آماده‌سازی فروشگاه...
        </div>
      }
    >
      <StorefrontProductsPage />
    </Suspense>
  );
}
