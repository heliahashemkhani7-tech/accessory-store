import { NextRequest } from "next/server";
import { attributeModule } from "@/features/attributes/attribute.module";
import { createAttributeValueSchema } from "@/features/attributes/presentation/schemas/attribute.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    return successResponse(await attributeModule.listValues(id));
  },
);

export const POST = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();
    const { id } = await context.params;
    const validation = createAttributeValueSchema.safeParse(await request.json());

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid attribute value data.",
        statusCode: 400,
      });
    }

    return successResponse(
      await attributeModule.createValue(id, validation.data),
      "Attribute value created successfully.",
      201,
    );
  },
);
