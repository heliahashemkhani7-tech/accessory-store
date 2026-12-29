import { NextRequest } from "next/server";
import { prisma } from "@/shared/database/prisma";
import { requireAdmin } from "@/shared/auth/authorization";
import { parseJsonBody } from "@/shared/http/parse-json-body";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { categorySizeGuideSchema } from "@/features/categories/presentation/schemas/category-size-guide.schema";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (_request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { id } = await context.params;

  const guide = await prisma.categorySizeGuide.findUnique({
    where: { categoryId: id },
  });

  return successResponse(guide);
});

export const PUT = withApiHandler(async (request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { id } = await context.params;
  const parsed = categorySizeGuideSchema.safeParse(await parseJsonBody(request));

  if (!parsed.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات راهنمای سایز معتبر نیست.",
      statusCode: 400,
    });
  }

  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!category) {
    throw new AppError({
      code: ERROR_CODES.NOT_FOUND,
      message: "دسته‌بندی پیدا نشد.",
      statusCode: 404,
    });
  }

  const data = {
    title: parsed.data.title,
    description: parsed.data.description || null,
    instructions: parsed.data.instructions || null,
    imageUrl: parsed.data.imageUrl || null,
    columns: parsed.data.columns,
    rows: parsed.data.rows,
  };

  const guide = await prisma.categorySizeGuide.upsert({
    where: { categoryId: id },
    create: { categoryId: id, ...data },
    update: data,
  });

  return successResponse(guide, "راهنمای سایز ذخیره شد.");
});

export const DELETE = withApiHandler(async (_request: NextRequest, context: RouteContext) => {
  await requireAdmin();
  const { id } = await context.params;

  await prisma.categorySizeGuide.deleteMany({
    where: { categoryId: id },
  });

  return successResponse(null, "راهنمای سایز حذف شد.");
});