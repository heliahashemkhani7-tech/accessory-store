import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import { postListQuerySchema } from "@/features/blog/presentation/schemas/blog.schema";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  const validation = postListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جستجوی مطالب وبلاگ معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await blogModule.listPublicPosts(validation.data);
  return successResponse(result);
});
