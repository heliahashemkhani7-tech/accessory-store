import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { paymentsModule } from "@/features/payments/payments.module";
import { createNotificationSafely } from "@/features/notifications/application/create-notification-safely";
import { completeMockPaymentSchema } from "@/features/payments/presentation/schemas/payment.schema";
import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{
    paymentId: string;
  }>;
};

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    if (
      process.env.NODE_ENV === "production" &&
      process.env.ENABLE_MOCK_PAYMENTS !== "true"
    ) {
      throw new AppError({
        code: ERROR_CODES.FORBIDDEN,
        message: "پرداخت آزمایشی در محیط عملیاتی غیرفعال است.",
        statusCode: 403,
      });
    }

    const session = await requireAuth();
    const { paymentId } = await context.params;
    const body = await parseJsonBody(request);
    const parsed = completeMockPaymentSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: parsed.error.issues[0]?.message ?? "نتیجه پرداخت معتبر نیست.",
        statusCode: 400,
      });
    }

    const payment = await paymentsModule.completeMockPayment.execute({
      userId: session.user.id,
      paymentId,
      outcome: parsed.data.outcome,
    });

    await createNotificationSafely({
      userId: session.user.id,
      type: "PAYMENT",
      title:
        payment.status === "SUCCESS"
          ? "پرداخت موفق بود"
          : "پرداخت ناموفق بود",
      message:
        payment.status === "SUCCESS"
          ? "پرداخت سفارش شما با موفقیت انجام شد."
          : "پرداخت سفارش شما ناموفق بود. می‌توانید دوباره تلاش کنید.",
      data: {
        orderId: payment.orderId,
        paymentId: payment.id,
        status: payment.status,
      },
    });

    return successResponse(payment, "پرداخت آزمایشی با موفقیت تکمیل شد.");
  },
);