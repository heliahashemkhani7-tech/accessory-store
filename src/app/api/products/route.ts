import { NextRequest } from "next/server";

import { productModule } from "@/features/catalog/product.module";
import {
  createProductSchema,
  productFiltersSchema,
} from "@/features/catalog/presentation/schemas/product.schema";

import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());

  const validation = productFiltersSchema.safeParse(params);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "فیلترهای ارسال‌شده معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await productModule.listProducts.execute(validation.data);

  return successResponse(result);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  const body: unknown = await request.json();

  const validation = createProductSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات محصول معتبر نیستند.",
      statusCode: 400,
    });
  }

  const product = await productModule.createProduct.execute(validation.data);

  return successResponse(product, "محصول با موفقیت ایجاد شد.", 201);
});
