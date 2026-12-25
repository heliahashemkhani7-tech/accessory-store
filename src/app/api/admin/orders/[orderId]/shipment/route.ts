import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { shippingModule } from "@/features/shipping/shipping.module";
import { ordersModule } from "@/features/orders/orders.module";
import { createNotificationSafely } from "@/features/notifications/application/create-notification-safely";
import {
  createShipmentSchema,
  updateShipmentSchema,
} from "@/features/shipping/presentation/schemas/shipping.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { orderId } = await context.params;

    if (!orderId?.trim()) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه سفارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = createShipmentSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مرسوله معتبر نیست.",
        statusCode: 400,
      });
    }

    const order = await ordersModule.getAdminOrderById.execute(orderId);

    const shipment = await shippingModule.createShipment({
      orderId,
      ...validation.data,
    });

    await createNotificationSafely({
      userId: order.userId,
      type: "SHIPPING",
      title: "مرسوله سفارش ایجاد شد",
      message: `مرسوله سفارش ${order.orderNumber} ایجاد شد.`,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        shipmentId: shipment.id,
        status: shipment.status,
        trackingCode: shipment.trackingCode,
      },
    });

    return successResponse(shipment, "مرسوله با موفقیت ایجاد شد.");
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const session = await requireAdmin();

    const { orderId } = await context.params;

    if (!orderId?.trim()) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه سفارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = updateShipmentSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مرسوله معتبر نیست.",
        statusCode: 400,
      });
    }

    const order = await ordersModule.getAdminOrderById.execute(orderId);
    const previousShipment = await shippingModule.findShipment(orderId);

    const shipment = await shippingModule.updateShipment({
      orderId,
      ...validation.data,
      changedById: session.user.id,
    });

    const statusChanged =
      previousShipment?.status !== shipment.status;

    const trackingCodeChanged =
      previousShipment?.trackingCode !== shipment.trackingCode;

    if (statusChanged || trackingCodeChanged) {
      await createNotificationSafely({
        userId: order.userId,
        type: "SHIPPING",
        title: statusChanged
          ? "وضعیت ارسال سفارش تغییر کرد"
          : "کد رهگیری سفارش تغییر کرد",
        message: statusChanged
          ? `وضعیت مرسوله سفارش ${order.orderNumber} به‌روزرسانی شد.`
          : `کد رهگیری سفارش ${order.orderNumber} به‌روزرسانی شد.`,
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          shipmentId: shipment.id,
          status: shipment.status,
          trackingCode: shipment.trackingCode,
        },
      });
    }

    return successResponse(shipment, "مرسوله با موفقیت ویرایش شد.");
  },
);

