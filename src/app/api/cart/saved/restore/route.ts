import { NextRequest } from "next/server";
import { cartModule } from "@/features/cart/cart.module";
import { requireAuth } from "@/shared/auth/authorization";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();
  const body = (await request.json()) as { savedCartId?: string };

  if (!body.savedCartId) {
    throw new Error("شناسه سبد ذخیره‌شده الزامی است.");
  }

  const cart = await cartModule.restoreSavedCart.execute(
    session.user.id,
    body.savedCartId,
  );

  return successResponse(cart, "سبد ذخیره‌شده بازیابی شد.");
});
