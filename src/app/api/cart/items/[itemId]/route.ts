import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { cartModule } from "@/features/cart/cart.module";
import {
  cartItemIdSchema,
  updateCartItemSchema,
} from "@/features/cart/presentation/schemas/cart.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ itemId: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const session = await requireAuth();
    const { itemId } = await context.params;

    const idValidation = cartItemIdSchema.safeParse({ itemId });

    if (!idValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه محصول در سبد خرید نامعتبر است.",
        statusCode: 400,
      });
    }

    const bodyValidation = updateCartItemSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!bodyValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "تعداد واردشده برای محصول نامعتبر است.",
        statusCode: 400,
      });
    }

    const cart = await cartModule.updateItem.execute({
      userId: session.user.id,
      itemId: idValidation.data.itemId,
      ...bodyValidation.data,
    });

    return successResponse(cart, "تعداد محصول در سبد خرید با موفقیت تغییر کرد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: Request, context: RouteContext) => {
    const session = await requireAuth();
    const { itemId } = await context.params;

    const validation = cartItemIdSchema.safeParse({ itemId });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه محصول در سبد خرید نامعتبر است.",
        statusCode: 400,
      });
    }

    const cart = await cartModule.removeItem.execute({
      userId: session.user.id,
      itemId: validation.data.itemId,
    });

    return successResponse(cart, "محصول با موفقیت از سبد خرید حذف شد.");
  },
);
