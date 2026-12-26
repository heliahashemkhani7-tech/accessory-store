import { NextRequest } from "next/server";

import { returnsModule } from "@/features/returns/returns.module";
import {
  returnRequestIdSchema,
  startReturnInspectionSchema,
} from "@/features/returns/presentation/schemas/admin-return.schema";

import { requireAdmin } from "@/shared/auth/authorization";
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
    await requireAdmin();

    const { returnRequestId } = await context.params;
    const idValidation = returnRequestIdSchema.safeParse({ returnRequestId });

    if (!idValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه درخواست مرجوعی معتبر نیست.",
        statusCode: 400,
      });
    }

    const body = await parseJsonBody(request);
    const validation = startReturnInspectionSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات شروع بازرسی معتبر نیست.",
        statusCode: 400,
      });
    }

    const result = await returnsModule.startInspection.execute({
      returnRequestId: idValidation.data.returnRequestId,
      ...validation.data,
    });

    return successResponse(result, "بازرسی کالای مرجوعی آغاز شد.");
  },
);