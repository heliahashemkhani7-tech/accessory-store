import { NextRequest } from "next/server";

import { ordersModule } from "@/features/orders/orders.module";
import { shippingModule } from "@/features/shipping/shipping.module";
import { orderIdSchema } from "@/features/orders/presentation/schemas/order.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { orderId } = await context.params;
    const validation = orderIdSchema.safeParse({ orderId });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه سفارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const order = await ordersModule.getAdminOrderById.execute(
      validation.data.orderId,
    );

    const shipment = await shippingModule.findShipment(order.id);

    return successResponse({ ...order, shipment });
  },
);