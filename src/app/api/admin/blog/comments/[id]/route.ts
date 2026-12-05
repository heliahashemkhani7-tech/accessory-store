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
      await request.json(),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid comment status.",
        statusCode: 400,
      });
    }

    const comment = await blogModule.updateCommentStatus(
      id,
      validation.data.status,
    );

    return successResponse(comment, "Comment status updated successfully.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    const comment = await blogModule.deleteComment(id);
    return successResponse(comment, "Comment deleted successfully.");
  },
);