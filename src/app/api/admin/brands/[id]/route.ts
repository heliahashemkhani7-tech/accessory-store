import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { z } from "zod";
import { brandModule } from "@/features/brands/brand.module";
import { updateBrandSchema } from "@/features/brands/presentation/schemas/brand.schema";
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

    return successResponse(await brandModule.getById(id));
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه برند معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = updateBrandSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات برند معتبر نیست.",
        statusCode: 400,
      });
    }

    const brand = await brandModule.update(id, validation.data);

    return successResponse(brand, "برند با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    const brand = await brandModule.deactivate(id);

    return successResponse(brand, "برند با موفقیت غیرفعال شد.");
  },
);
