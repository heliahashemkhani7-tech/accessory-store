import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { discountsModule } from "@/features/discounts/discounts.module";
import { validateCouponSchema } from "@/features/discounts/presentation/schemas/validate-coupon.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = validateCouponSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات کد تخفیف معتبر نیست.",
      statusCode: 400,
    });
  }

  const result = await discountsModule.validateCoupon.execute({
    userId: session.user.id,
    code: validation.data.code,
  });

  return successResponse(result, "کد تخفیف با موفقیت بررسی شد.");
});