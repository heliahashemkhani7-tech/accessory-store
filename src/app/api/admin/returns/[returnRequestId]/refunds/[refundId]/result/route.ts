import { NextRequest } from "next/server";

import { returnsModule } from "@/features/returns/returns.module";
import {
  recordRefundResultSchema,
} from "@/features/returns/presentation/schemas/admin-return.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { parseJsonBody } from "@/shared/http/parse-json-body";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{
    returnRequestId: string;
    refundId: string;
  }>;
};

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { returnRequestId, refundId } = await context.params;

    if (
      !returnRequestId?.trim() ||
      !refundId?.trim() ||
      returnRequestId.length > 128 ||
      refundId.length > 128
    ) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه درخواست یا بازپرداخت معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = recordRefundResultSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "نتیجه بازپرداخت معتبر نیست.",
        statusCode: 400,
      });
    }

    const result = await returnsModule.recordRefundResult.execute({
      returnRequestId,
      refundId,
      ...validation.data,
    });

    return successResponse(
      result,
      "نتیجه ثبت بازپرداخت آزمایشی ذخیره شد.",
    );
  },
);