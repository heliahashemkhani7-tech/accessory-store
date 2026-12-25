import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { z } from "zod";
import { pageModule } from "@/features/content/page.module";
import { updatePageSchema } from "@/features/content/presentation/schemas/page.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه صفحه معتبر نیست.",
        statusCode: 400,
      });
    }

    return successResponse(await pageModule.getById(id));
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه صفحه معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = updatePageSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات صفحه معتبر نیست.",
        statusCode: 400,
      });
    }

    const page = await pageModule.update(id, validation.data);

    return successResponse(page, "صفحه با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه صفحه معتبر نیست.",
        statusCode: 400,
      });
    }

    const page = await pageModule.delete(id);

    return successResponse(page, "صفحه با موفقیت حذف شد.");
  },
);
