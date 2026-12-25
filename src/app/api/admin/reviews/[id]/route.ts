import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { reviewsModule } from "@/features/reviews/reviews.module";
import { updateReviewStatusSchema, updateAdminReviewSchema } from "@/features/reviews/presentation/schemas/review.schema";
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
    const validation = updateReviewStatusSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "وضعیت دیدگاه معتبر نیست.",
        statusCode: 400,
      });
    }

    const review = await reviewsModule.updateStatus(
      id,
      validation.data.status,
    );

    return successResponse(review, "وضعیت دیدگاه با موفقیت ویرایش شد.");
  },
);


export const PUT = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const validation = updateAdminReviewSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات ویرایش دیدگاه معتبر نیست.",
        statusCode: 400,
      });
    }

    const review = await reviewsModule.updateContentByAdmin({
      id,
      ...validation.data,
    });

    return successResponse(review, "محتوای دیدگاه با موفقیت ویرایش شد.");
  },
);
export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const review = await reviewsModule.delete(id);

    return successResponse(review, "دیدگاه با موفقیت حذف شد.");
  },
);