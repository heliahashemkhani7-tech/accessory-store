import { NextRequest } from "next/server";

import { shippingModule } from "@/features/shipping/shipping.module";
import { createShippingMethodSchema } from "@/features/shipping/presentation/schemas/shipping.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();

  const methods = await shippingModule.listMethods();

  return successResponse(methods);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = createShippingMethodSchema.safeParse(
    await request.json(),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid shipping method data.",
      statusCode: 400,
    });
  }

  const method = await shippingModule.createMethod(validation.data);

  return successResponse(method, "Shipping method created successfully.");
});