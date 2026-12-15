import { auth } from "@/auth";
import { WishlistPage } from "@/features/wishlist/presentation/components/wishlist-page";

export default async function WishlistRoute() {
  const session = await auth();

  return <WishlistPage isAuthenticated={Boolean(session?.user)} />;
}
