import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { requireAdmin } from "@/shared/auth/authorization";
import { productImageModule } from "@/features/catalog/product-image.module";

import {
  updateProductImageSchema,
} from "@/features/catalog/presentation/schemas/product-image.schema";

import {
  ProductImageNotFoundError,
} from "@/features/catalog/domain/errors/product-image.errors";

import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{
    id: string;
    imageId: string;
  }>;
};

async function getOwnedImage(id: string, imageId: string) {
  const images = await productImageModule.list.execute(id);
  const image = images.find((item) => item.id === imageId);

  if (!image) {
    throw new ProductImageNotFoundError(imageId);
  }

  return image;
}

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id, imageId } = await context.params;

    await getOwnedImage(id, imageId);

    const body: unknown = await parseJsonBody(request);
    const validation = updateProductImageSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات ویرایش تصویر محصول معتبر نیست.",
        statusCode: 400,
      });
    }

    const image = await productImageModule.update.execute(
      id,
      imageId,
      validation.data,
    );

    return successResponse(image, "تصویر محصول با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id, imageId } = await context.params;

    await getOwnedImage(id, imageId);

    await productImageModule.delete.execute(id, imageId);

    return successResponse(null, "تصویر محصول با موفقیت حذف شد.");
  },
);