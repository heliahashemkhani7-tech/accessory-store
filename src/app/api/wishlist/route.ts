import { requireAuth } from "@/shared/auth/authorization";
import { wishlistModule } from "@/features/wishlist/wishlist.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();

  const wishlist = await wishlistModule.getWishlist.execute(
    session.user.id,
  );

  return successResponse(wishlist);
});

export const DELETE = withApiHandler(async () => {
  const session = await requireAuth();

  const wishlist = await wishlistModule.clearWishlist.execute(
    session.user.id,
  );

  return successResponse(wishlist, "فهرست علاقه‌مندی‌ها با موفقیت پاک شد.");
});