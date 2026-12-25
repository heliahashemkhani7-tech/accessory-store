import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { reviewsModule } from "@/features/reviews/reviews.module";
import { updateReviewReportStatusSchema } from "@/features/reviews/presentation/schemas/review.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const validation = updateReviewReportStatusSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "وضعیت گزارش معتبر نیست.",
        statusCode: 400,
      });
    }

    const report = await reviewsModule.updateReportStatus(
      id,
      validation.data.status,
    );

    return successResponse(report, "وضعیت گزارش با موفقیت تغییر کرد.");
  },
);