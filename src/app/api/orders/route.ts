import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { ordersModule } from "@/features/orders/orders.module";
import { createNotificationSafely } from "@/features/notifications/application/create-notification-safely";
import {
  createOrderSchema,
  orderQuerySchema,
} from "@/features/orders/presentation/schemas/order.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = createOrderSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات سفارش معتبر نیست.",
      statusCode: 400,
    });
  }

  const order = await ordersModule.createOrder.execute({
    userId: session.user.id,
    ...validation.data,
  });

  await createNotificationSafely({
    userId: order.userId,
    type: "ORDER",
    title: "سفارش جدید ثبت شد",
    message: `سفارش ${order.orderNumber} با موفقیت ثبت شد.`,
    data: {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
    },
  });

  return successResponse(order, "سفارش با موفقیت ثبت شد.", 201);
});

export const GET = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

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

  const orders = await ordersModule.getMyOrders.execute(
    session.user.id,
    validation.data,
  );

  return successResponse(orders);
});