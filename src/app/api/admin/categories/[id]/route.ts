import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { z } from "zod";
import { categoryModule } from "@/features/categories/category.module";
import { updateCategorySchema } from "@/features/categories/presentation/schemas/category.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (_request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { id } = await context.params;
  return successResponse(await categoryModule.getById(id));
});

export const PATCH = withApiHandler(async (request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { id } = await context.params;

  if (!z.string().trim().min(1).safeParse(id).success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "شناسه دسته‌بندی معتبر نیست.",
      statusCode: 400,
    });
  }

  const validation = updateCategorySchema.safeParse(await parseJsonBody(request));
  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات دسته‌بندی معتبر نیست.",
      statusCode: 400,
    });
  }

  return successResponse(
    await categoryModule.update(id, validation.data),
    "دسته‌بندی با موفقیت ویرایش شد.",
  );
});

export const DELETE = withApiHandler(async (_request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { id } = await context.params;
  const category = await categoryModule.deactivate(id);
  return successResponse(category, "دسته‌بندی با موفقیت غیرفعال شد.");
});
