import { NextRequest } from "next/server";
import { storefrontProductFiltersSchema } from "@/features/storefront/presentation/schemas/storefront-product.schema";
import { storefrontModule } from "@/features/storefront/storefront.module";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { withApiHandler } from "@/shared/http/api-handler";
import { successResponse } from "@/shared/http/api-response";

export const GET = withApiHandler(async (request: NextRequest) => {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const validation = storefrontProductFiltersSchema.safeParse(params);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "فیلترهای محصولات فروشگاه معتبر نیستند.",
      statusCode: 400,
    });
  }

  const result = await storefrontModule.listProducts.execute(validation.data);

  return successResponse(result);
});