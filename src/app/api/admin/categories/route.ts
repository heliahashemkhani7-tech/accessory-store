import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { categoryModule } from "@/features/categories/category.module";
import { createCategorySchema } from "@/features/categories/presentation/schemas/category.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  return successResponse(await categoryModule.list(true));
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();
  const validation = createCategorySchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات دسته‌بندی معتبر نیست.",
      statusCode: 400,
    });
  }

  const category = await categoryModule.create(validation.data);
  return successResponse(category, "دسته‌بندی با موفقیت ایجاد شد.", 201);
});
