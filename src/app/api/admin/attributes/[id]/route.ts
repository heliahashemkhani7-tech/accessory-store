import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { z } from "zod";
import { attributeModule } from "@/features/attributes/attribute.module";
import { updateAttributeSchema } from "@/features/attributes/presentation/schemas/attribute.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    return successResponse(await attributeModule.getById(id));
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه ویژگی معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = updateAttributeSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات ویژگی معتبر نیست.",
        statusCode: 400,
      });
    }

    return successResponse(
      await attributeModule.update(id, validation.data),
      "ویژگی با موفقیت ویرایش شد.",
    );
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    await attributeModule.delete(id);
    return successResponse(null, "ویژگی با موفقیت حذف شد.");
  },
);
