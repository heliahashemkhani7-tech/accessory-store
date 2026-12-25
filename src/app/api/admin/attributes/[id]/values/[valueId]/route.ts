import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { attributeModule } from "@/features/attributes/attribute.module";
import { updateAttributeValueSchema } from "@/features/attributes/presentation/schemas/attribute.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string; valueId: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id, valueId } = await context.params;
    const validation = updateAttributeValueSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مقدار ویژگی معتبر نیست.",
        statusCode: 400,
      });
    }

    return successResponse(
      await attributeModule.updateValue(id, valueId, validation.data),
      "مقدار ویژگی با موفقیت ویرایش شد.",
    );
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id, valueId } = await context.params;
    await attributeModule.deleteValue(id, valueId);
    return successResponse(null, "مقدار ویژگی با موفقیت حذف شد.");
  },
);
