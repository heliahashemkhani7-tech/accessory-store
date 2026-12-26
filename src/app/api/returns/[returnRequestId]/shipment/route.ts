import { NextRequest } from "next/server";

import { returnsModule } from "@/features/returns/returns.module";
import { submitReturnShipmentSchema } from "@/features/returns/presentation/schemas/return.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { parseJsonBody } from "@/shared/http/parse-json-body";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ returnRequestId: string }>;
};

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const session = await requireAuth();
    const { returnRequestId } = await context.params;

    if (!returnRequestId || returnRequestId.length > 128) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه درخواست مرجوعی معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = submitReturnShipmentSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "کد رهگیری معتبر نیست.",
        statusCode: 400,
      });
    }

    const result = await returnsModule.submitReturnShipment.execute({
      returnRequestId,
      userId: session.user.id,
      ...validation.data,
    });

    return successResponse(result, "کد رهگیری مرسوله مرجوعی ثبت شد.");
  },
);
