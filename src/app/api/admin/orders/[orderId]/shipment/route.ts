import { NextRequest } from "next/server";

import { shippingModule } from "@/features/shipping/shipping.module";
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
      await request.json(),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مرسوله معتبر نیست.",
        statusCode: 400,
      });
    }

    const shipment = await shippingModule.createShipment({
      orderId,
      ...validation.data,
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
      await request.json(),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مرسوله معتبر نیست.",
        statusCode: 400,
      });
    }

    const shipment = await shippingModule.updateShipment({
      orderId,
      ...validation.data,
      changedById: session.user.id,
    });

    return successResponse(shipment, "مرسوله با موفقیت ویرایش شد.");
  },
);

