import { NextRequest } from "next/server";

import { reviewsModule } from "@/features/reviews/reviews.module";
import { reviewListQuerySchema } from "@/features/reviews/presentation/schemas/review.schema";
import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = reviewListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جست‌وجوی دیدگاه معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await reviewsModule.listMine(
    session.user.id,
    validation.data.page,
    validation.data.limit,
  );

  return successResponse(result);
});