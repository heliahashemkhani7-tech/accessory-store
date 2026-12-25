import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/shared/auth/authorization";
import { productModule } from "@/features/catalog/product.module";
import { productSpecificationModule } from "@/features/catalog/product-specification.module";
import { replaceProductSpecificationsSchema } from "@/features/catalog/presentation/schemas/product-specification.schema";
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
    await productModule.getProductById.execute(id);

    const specifications =
      await productSpecificationModule.listByProduct.execute(id);

    return successResponse(specifications);
  },
);

export const PUT = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const body: unknown = await parseJsonBody(request);
    const validation = replaceProductSpecificationsSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات مشخصات ثابت محصول معتبر نیست.",
        statusCode: 400,
      });
    }

    const specifications = await productSpecificationModule.replace.execute(
      id,
      validation.data.specifications,
    );

    return successResponse(specifications, "مشخصات محصول ذخیره شد.");
  },
);