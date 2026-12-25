import { parseJsonBody } from "@/shared/http/parse-json-body";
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

  const validation = addCartItemSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات محصول برای افزودن به سبد خرید نامعتبر است.",
      statusCode: 400,
    });
  }

  const cart = await cartModule.addItem.execute({
    userId: session.user.id,
    ...validation.data,
  });

  return successResponse(cart, "محصول با موفقیت به سبد خرید اضافه شد.", 201);
});
