import { NextRequest } from "next/server";

import { ordersModule } from "@/features/orders/orders.module";
import { orderQuerySchema } from "@/features/orders/presentation/schemas/order.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = orderQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جست‌وجوی سفارش معتبر نیستند.",
      statusCode: 400,
    });
  }

  const orders = await ordersModule.getAllOrders.execute(validation.data);

  return successResponse(orders);
});