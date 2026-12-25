import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { reviewsModule } from "@/features/reviews/reviews.module";
import { createReviewReportSchema } from "@/features/reviews/presentation/schemas/review.schema";
import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const session = await requireAuth();
    const { id } = await context.params;

    const validation = createReviewReportSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "دلیل گزارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const report = await reviewsModule.createReport({
      reviewId: id,
      reporterId: session.user.id,
      reason: validation.data.reason,
    });

    return successResponse(
      { id: report.id, status: report.status },
      "گزارش شما با موفقیت ثبت شد.",
      201,
    );
  },
);