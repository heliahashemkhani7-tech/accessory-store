import { NextRequest } from "next/server";

import { cartModule } from "@/features/cart/cart.module";
import { addCartItemSchema } from "@/features/cart/presentation/schemas/cart.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = addCartItemSchema.safeParse(await request.json());

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid cart item data.",
      statusCode: 400,
    });
  }

  const cart = await cartModule.addItem.execute({
    userId: session.user.id,
    ...validation.data,
  });

  return successResponse(cart, "Item added to cart successfully.", 201);
});
