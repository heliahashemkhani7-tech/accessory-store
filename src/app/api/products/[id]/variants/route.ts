import { NextRequest } from "next/server";
import { requireAdmin } from "@/shared/auth/authorization";

import { productVariantModule } from "@/features/catalog/product-variant.module";
import { createVariantSchema } from "@/features/catalog/presentation/schemas/product-variant.schema";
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

    const variants = await productVariantModule.listByProduct.execute(id);

    return successResponse(variants);
  },
);

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const body: unknown = await request.json();

    const validation = createVariantSchema.safeParse({
      ...(typeof body === "object" && body !== null ? body : {}),
      productId: id,
    });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات تنوع محصول معتبر نیست.",
        statusCode: 400,
      });
    }

    const variant = await productVariantModule.create.execute(validation.data);

    return successResponse(variant, "تنوع محصول ایجاد شد.", 201);
  },
);
