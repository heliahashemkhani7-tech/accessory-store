import { NextRequest } from "next/server";
import { attributeModule } from "@/features/attributes/attribute.module";
import { createAttributeSchema } from "@/features/attributes/presentation/schemas/attribute.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  return successResponse(await attributeModule.list());
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = createAttributeSchema.safeParse(await request.json());

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid attribute data.",
      statusCode: 400,
    });
  }

  return successResponse(
    await attributeModule.create(validation.data),
    "Attribute created successfully.",
    201,
  );
});
