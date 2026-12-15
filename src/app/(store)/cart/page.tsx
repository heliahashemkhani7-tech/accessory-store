import { auth } from "@/auth";
import { CartPageContent } from "@/features/cart/presentation/components/cart-page-content";

export default async function CartPage() {
  const session = await auth();

  return (
    <CartPageContent
      isAuthenticated={Boolean(session?.user?.id)}
      userId={session?.user?.id}
    />
  );
}
