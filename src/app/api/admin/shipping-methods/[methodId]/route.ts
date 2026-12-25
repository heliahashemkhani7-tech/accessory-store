import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { z } from "zod";

import { shippingModule } from "@/features/shipping/shipping.module";
import { updateShippingMethodSchema } from "@/features/shipping/presentation/schemas/shipping.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ methodId: string }>;
};

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { methodId } = await context.params;

    const idValidation = z.string().trim().min(1).safeParse(methodId);

    if (!idValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه روش ارسال معتبر نیست.",
        statusCode: 400,
      });
    }

    const bodyValidation = updateShippingMethodSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!bodyValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات روش ارسال معتبر نیست.",
        statusCode: 400,
      });
    }

    const method = await shippingModule.updateMethod({
      id: idValidation.data,
      ...bodyValidation.data,
    });

    return successResponse(method, "روش ارسال با موفقیت ویرایش شد.");
  },
);