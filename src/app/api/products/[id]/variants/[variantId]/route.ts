import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/shared/auth/authorization";
import { productModule } from "@/features/catalog/product.module";
import { productVariantModule } from "@/features/catalog/product-variant.module";
import { updateVariantSchema } from "@/features/catalog/presentation/schemas/product-variant.schema";
import { ProductNotFoundError } from "@/features/catalog/domain/errors/product.errors";
import { VariantNotFoundError } from "@/features/catalog/domain/errors/variant.errors";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{
    id: string;
    variantId: string;
  }>;
};

async function getOwnedVariant(id: string, variantId: string) {
  const variant = await productVariantModule.getById.execute(variantId);

  if (variant.productId !== id) {
    throw new VariantNotFoundError(variantId);
  }

  return variant;
}

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    const { id, variantId } = await context.params;
    const product = await productModule.getProductById.execute(id);

    if (product.status !== "ACTIVE") {
      throw new ProductNotFoundError(id);
    }

    const variant = await getOwnedVariant(id, variantId);

    if (!variant.isActive) {
      throw new VariantNotFoundError(variantId);
    }

    return successResponse(variant);
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id, variantId } = await context.params;
    await getOwnedVariant(id, variantId);

    const body: unknown = await parseJsonBody(request);
    const validation = updateVariantSchema.safeParse(body);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات ویرایش تنوع محصول معتبر نیست.",
        statusCode: 400,
      });
    }

    const variant = await productVariantModule.update.execute(
      variantId,
      validation.data,
    );

    return successResponse(variant, "تنوع محصول ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id, variantId } = await context.params;
    await getOwnedVariant(id, variantId);

    await productVariantModule.delete.execute(variantId);

    return successResponse(null, "تنوع محصول غیرفعال شد.");
  },
);