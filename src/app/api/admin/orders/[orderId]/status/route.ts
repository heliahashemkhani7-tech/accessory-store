import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { ordersModule } from "@/features/orders/orders.module";
import { createNotificationSafely } from "@/features/notifications/application/create-notification-safely";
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
      await parseJsonBody(request),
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

    const statusMessages = {
      PENDING: "سفارش در انتظار پرداخت است.",
      CONFIRMED: "سفارش شما تأیید شد.",
      PROCESSING: "سفارش شما در حال آماده‌سازی است.",
      SHIPPED: "سفارش شما ارسال شد.",
      DELIVERED: "سفارش شما تحویل داده شد.",
      CANCELLED: "سفارش شما لغو شد.",
      REFUNDED: "مبلغ سفارش شما بازپرداخت شد.",
    } as const;

    await createNotificationSafely({
      userId: order.userId,
      type: "ORDER",
      title: "وضعیت سفارش تغییر کرد",
      message: `سفارش ${order.orderNumber}: ${statusMessages[order.status]}`,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
      },
    });

    return successResponse(order, "وضعیت سفارش با موفقیت ویرایش شد.");
  },
);