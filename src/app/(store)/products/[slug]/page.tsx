import { auth } from "@/auth";
import { StorefrontProductDetailsPage } from "@/features/storefront/presentation/components/storefront-product-details-page";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const [{ slug }, session] = await Promise.all([params, auth()]);

  return (
    <StorefrontProductDetailsPage
      slug={slug}
      isAuthenticated={Boolean(session?.user)}
    />
  );
}