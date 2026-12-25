import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { blogModule } from "@/features/blog/blog.module";
import { createTagSchema } from "@/features/blog/presentation/schemas/blog.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (_request: NextRequest) => {
  await requireAdmin();
  const tags = await blogModule.listTags();
  return successResponse(tags);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();
  const validation = createTagSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات برچسب واردشده معتبر نیست.",
      statusCode: 400,
    });
  }

  const tag = await blogModule.createTag(validation.data);
  return successResponse(tag, "برچسب با موفقیت ایجاد شد.", 201);
});
