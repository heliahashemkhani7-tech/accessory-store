import { requireAuth } from "@/shared/auth/authorization";
import { cartModule } from "@/features/cart/cart.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();

  const cart = await cartModule.getCart.execute(session.user.id);

  return successResponse(cart);
});

export const DELETE = withApiHandler(async () => {
  const session = await requireAuth();

  const cart = await cartModule.clearCart.execute(session.user.id);

  return successResponse(cart, "سبد خرید با موفقیت خالی شد.");
});
