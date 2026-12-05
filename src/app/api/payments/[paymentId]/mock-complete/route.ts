import { NextRequest } from "next/server";

import { paymentsModule } from "@/features/payments/payments.module";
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
        message: "Mock payments are disabled in production.",
        statusCode: 403,
      });
    }

    const session = await requireAuth();
    const { paymentId } = await context.params;
    const body = await request.json();
    const parsed = completeMockPaymentSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: parsed.error.issues[0]?.message ?? "Invalid payment outcome.",
        statusCode: 400,
      });
    }

    const payment = await paymentsModule.completeMockPayment.execute({
      userId: session.user.id,
      paymentId,
      outcome: parsed.data.outcome,
    });

    return successResponse(payment, "Mock payment completed successfully.");
  },
);