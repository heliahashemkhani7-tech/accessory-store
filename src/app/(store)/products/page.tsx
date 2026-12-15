import { Suspense } from "react";
import { auth } from "@/auth";
import { StorefrontProductsPage } from "@/features/storefront/presentation/components/storefront-products-page";

export default async function ProductsPage() {
  const session = await auth();
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[50vh] max-w-[var(--content-max-width)] px-4 py-16 text-center text-sm text-brand-muted">
          در حال آماده‌سازی فروشگاه...
        </div>
      }
    >
      <StorefrontProductsPage
        isAuthenticated={Boolean(session?.user?.id)}
        userId={session?.user?.id}
      />
    </Suspense>
  );
}
