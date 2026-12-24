import { NextRequest } from "next/server";

import { reviewsModule } from "@/features/reviews/reviews.module";
import { adminReviewReportQuerySchema } from "@/features/reviews/presentation/schemas/review.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = adminReviewReportQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جست‌وجوی گزارش‌ها معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await reviewsModule.listReports(validation.data);

  return successResponse(result);
});