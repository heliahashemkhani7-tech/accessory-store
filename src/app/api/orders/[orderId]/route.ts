import { ordersModule } from "@/features/orders/orders.module";
import { shippingModule } from "@/features/shipping/shipping.module";
import { orderIdSchema } from "@/features/orders/presentation/schemas/order.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export const GET = withApiHandler(
  async (_request: Request, context: RouteContext) => {
    const session = await requireAuth();
    const { orderId } = await context.params;

    const validation = orderIdSchema.safeParse({ orderId });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه سفارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const order = await ordersModule.getOrderById.execute({
      orderId: validation.data.orderId,
      userId: session.user.id,
    });

    const shipment = await shippingModule.findShipment(order.id);

    return successResponse({ ...order, shipment });
  },
);