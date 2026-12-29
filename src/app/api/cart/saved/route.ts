import { NextRequest } from "next/server";
import { cartModule } from "@/features/cart/cart.module";
import { requireAuth } from "@/shared/auth/authorization";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();
  const savedCarts = await cartModule.listSavedCarts.execute(session.user.id);
  return successResponse(savedCarts);
});

export const POST = withApiHandler(async (_request: NextRequest) => {
  const session = await requireAuth();
  const cart = await cartModule.getCart.execute(session.user.id);

  if (cart.items.length === 0) {
    throw new Error("Cannot save an empty cart.");
  }

  const savedCart = await cartModule.saveCart.execute({
    userId: session.user.id,
    items: cart.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    })),
  });

  await cartModule.clearCart.execute(session.user.id);

  return successResponse(
    savedCart,
    "سبد خرید برای بعد ذخیره شد و سبد فعلی خالی شد.",
    201,
  );
});

export const DELETE = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();
  const body = (await request.json()) as { savedCartId?: string };

  if (!body.savedCartId) {
    throw new Error("شناسه سبد ذخیره‌شده الزامی است.");
  }

  await cartModule.deleteSavedCart.execute(
    session.user.id,
    body.savedCartId,
  );

  return successResponse(null, "سبد ذخیره‌شده حذف شد.");
});
