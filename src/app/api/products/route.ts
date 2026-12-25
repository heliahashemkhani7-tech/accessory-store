import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/shared/auth/authorization";
import {
  createProductSchema,
  productFiltersSchema,
} from "@/features/catalog/presentation/schemas/product.schema";
import { productModule } from "@/features/catalog/product.module";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { withApiHandler } from "@/shared/http/api-handler";
import { successResponse } from "@/shared/http/api-response";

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

  const result = await productModule.listProducts.execute({
    ...validation.data,
    status: "ACTIVE",
  });

  return successResponse(result);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const body: unknown = await parseJsonBody(request);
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