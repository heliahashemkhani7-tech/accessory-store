import { NextRequest } from "next/server";

import { ordersModule } from "@/features/orders/orders.module";
import {
  orderIdSchema,
  orderStatusSchema,
} from "@/features/orders/presentation/schemas/order.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { orderId } = await context.params;

    const idValidation = orderIdSchema.safeParse({ orderId });

    if (!idValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه سفارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const bodyValidation = orderStatusSchema.safeParse(
      await request.json(),
    );

    if (!bodyValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "وضعیت سفارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const order = await ordersModule.updateOrderStatus.execute({
      orderId: idValidation.data.orderId,
      status: bodyValidation.data.status,
    });

    return successResponse(order, "وضعیت سفارش با موفقیت ویرایش شد.");
  },
);