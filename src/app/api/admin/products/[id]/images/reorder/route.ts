import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { requireAdmin } from "@/shared/auth/authorization";
import { productImageModule } from "@/features/catalog/product-image.module";
import { reorderProductImagesSchema } from "@/features/catalog/presentation/schemas/product-image.schema";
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
    const body: unknown = await parseJsonBody(request);
    const validation = reorderProductImagesSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مرتب‌سازی تصاویر محصول معتبر نیست.",
        statusCode: 400,
      });
    }

    const { imageId, targetImageId } = validation.data;

    await productImageModule.reorder.execute(id, imageId, targetImageId);

    return successResponse(null, "ترتیب تصاویر محصول با موفقیت تغییر کرد.");
  },
);