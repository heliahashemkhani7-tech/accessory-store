import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { reviewsModule } from "@/features/reviews/reviews.module";
import {
  createReviewSchema,
  reviewListQuerySchema,
} from "@/features/reviews/presentation/schemas/review.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;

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

    const result = await reviewsModule.listPublic({
      productId: id,
      ...validation.data,
    });

    return successResponse(result);
  },
);

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const session = await requireAuth();
    const { id } = await context.params;

    const validation = createReviewSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات دیدگاه معتبر نیست.",
        statusCode: 400,
      });
    }

    const review = await reviewsModule.create({
      userId: session.user.id,
      productId: id,
      ...validation.data,
    });

    return successResponse(
      { id: review.id, status: review.status },
      "دیدگاه شما ثبت شد و در انتظار تأیید است.",
      201,
    );
  },
);