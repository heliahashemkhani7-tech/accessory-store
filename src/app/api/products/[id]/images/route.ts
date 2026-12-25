import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { requireAdmin } from "@/shared/auth/authorization";
import { productModule } from "@/features/catalog/product.module";
import { productImageModule } from "@/features/catalog/product-image.module";

import { createProductImageSchema } from "@/features/catalog/presentation/schemas/product-image.schema";
import { ProductNotFoundError } from "@/features/catalog/domain/errors/product.errors";

import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;

    const product = await productModule.getProductById.execute(id);

    if (product.status !== "ACTIVE") {
      throw new ProductNotFoundError(id);
    }

    const images = await productImageModule.list.execute(id);

    return successResponse(images);
  },
);

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const body: unknown = await parseJsonBody(request);

    const validation = createProductImageSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات تصویر محصول معتبر نیست.",
        statusCode: 400,
      });
    }

    const image = await productImageModule.add.execute(
      id,
      validation.data,
    );

    return successResponse(image, "تصویر محصول با موفقیت اضافه شد.", 201);
  },
);