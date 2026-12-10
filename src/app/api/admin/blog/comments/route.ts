import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import { adminCommentListQuerySchema } from "@/features/blog/presentation/schemas/blog.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = adminCommentListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جستجوی دیدگاه‌ها معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await blogModule.listAdminComments(validation.data);
  return successResponse(result);
});
