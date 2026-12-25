import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import {
  adminPostListQuerySchema,
  createPostSchema,
} from "@/features/blog/presentation/schemas/blog.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = adminPostListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "پارامترهای جستجوی مطالب وبلاگ معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await blogModule.listAdminPosts(validation.data);
  return successResponse(result);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAdmin();
  const validation = createPostSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات مطلب واردشده معتبر نیست.",
      statusCode: 400,
    });
  }

  const post = await blogModule.createPost({
    authorId: session.user.id,
    ...validation.data,
  });

  return successResponse(post, "مطلب با موفقیت ایجاد شد.", 201);
});
