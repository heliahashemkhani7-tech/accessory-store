import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import {
  updateCommentStatusSchema,
} from "@/features/blog/presentation/schemas/blog.schema";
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
    const validation = updateCommentStatusSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "وضعیت دیدگاه معتبر نیست.",
        statusCode: 400,
      });
    }

    const comment = await blogModule.updateCommentStatus(
      id,
      validation.data.status,
    );

    return successResponse(comment, "وضعیت دیدگاه با موفقیت تغییر کرد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    const comment = await blogModule.deleteComment(id);
    return successResponse(comment, "دیدگاه با موفقیت حذف شد.");
  },
);
