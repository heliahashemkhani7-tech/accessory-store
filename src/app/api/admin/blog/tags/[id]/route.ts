import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import { updateTagSchema } from "@/features/blog/presentation/schemas/blog.schema";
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
    const validation = updateTagSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات برچسب واردشده معتبر نیست.",
        statusCode: 400,
      });
    }

    const tag = await blogModule.updateTag(id, validation.data);
    return successResponse(tag, "برچسب با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    const tag = await blogModule.deleteTag(id);
    return successResponse(tag, "برچسب با موفقیت حذف شد.");
  },
);
