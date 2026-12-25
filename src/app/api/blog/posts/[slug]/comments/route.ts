import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { auth } from "@/auth";
import { blogModule } from "@/features/blog/blog.module";
import {
  commentListQuerySchema,
  createCommentSchema,
} from "@/features/blog/presentation/schemas/blog.schema";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export const GET = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const { slug } = await context.params;

    const validation = commentListQuerySchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "پارامترهای دریافت دیدگاه‌ها معتبر نیستند.",
        statusCode: 400,
      });
    }

    const post = await blogModule.findPostBySlug(slug);
    const result = await blogModule.listPublicComments(
      post.id,
      validation.data.page,
      validation.data.limit,
    );

    return successResponse(result);
  },
);

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    const { slug } = await context.params;
    const validation = createCommentSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات دیدگاه واردشده معتبر نیست.",
        statusCode: 400,
      });
    }

    const session = await auth();
    const user = session?.user;

    if (!user && (!validation.data.name || !validation.data.email)) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "برای ثبت دیدگاه به‌صورت مهمان، وارد کردن نام و ایمیل الزامی است.",
        statusCode: 400,
      });
    }

    const post = await blogModule.findPostBySlug(slug);

    const comment = await blogModule.createComment({
      postId: post.id,
      userId: user?.id ?? null,
      name: user ? (validation.data.name ?? user.name ?? undefined) : validation.data.name,
      email: user ? (validation.data.email ?? user.email ?? undefined) : validation.data.email,
      content: validation.data.content,
    });

    return successResponse(
      { id: comment.id, status: comment.status },
      "دیدگاه شما با موفقیت ثبت شد و پس از تأیید منتشر خواهد شد.",
      201,
    );
  },
);
