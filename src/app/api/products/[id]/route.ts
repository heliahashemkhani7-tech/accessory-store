import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { productModule } from "@/features/catalog/product.module";
import { updateProductSchema } from "@/features/catalog/presentation/schemas/product.schema";
import { ProductNotFoundError } from "@/features/catalog/domain/errors/product.errors";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";
import { requireAdmin } from "@/shared/auth/authorization";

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

    return successResponse(product);
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const body: unknown = await parseJsonBody(request);
    const validation = updateProductSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات ویرایش محصول معتبر نیستند.",
        statusCode: 400,
      });
    }

    const product = await productModule.updateProduct.execute(
      id,
      validation.data,
    );

    return successResponse(product, "محصول با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    await productModule.deleteProduct.execute(id);

    return successResponse(null, "محصول با موفقیت آرشیو شد.");
  },
);