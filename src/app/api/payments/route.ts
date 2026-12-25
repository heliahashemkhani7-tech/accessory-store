import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { paymentsModule } from "@/features/payments/payments.module";
import { startPaymentSchema } from "@/features/payments/presentation/schemas/payment.schema";
import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();
  const body = await parseJsonBody(request);
  const parsed = startPaymentSchema.safeParse(body);

  if (!parsed.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: parsed.error.issues[0]?.message ?? "اطلاعات پرداخت معتبر نیست.",
      statusCode: 400,
    });
  }

  const payment = await paymentsModule.startPayment.execute({
    userId: session.user.id,
    orderId: parsed.data.orderId,
  });

  return successResponse(payment, "فرایند پرداخت با موفقیت آغاز شد.", 201);
});