import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { guestCommerceModule } from "@/features/guest-commerce/guest-commerce.module";
import { mergeGuestCommerceSchema } from "@/features/guest-commerce/presentation/schemas/merge-guest-commerce.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = mergeGuestCommerceSchema.safeParse(
    await parseJsonBody(request),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات سبد خرید و علاقه‌مندی‌های مهمان معتبر نیست.",
      statusCode: 400,
    });
  }

  const result = await guestCommerceModule.merge.execute(
    session.user.id,
    validation.data,
  );

  return successResponse(
    result,
    result.alreadyMerged
      ? "اطلاعات مهمان قبلاً با حساب شما ادغام شده است."
      : "سبد خرید و علاقه‌مندی‌ها با موفقیت به حساب شما منتقل شدند.",
  );
});