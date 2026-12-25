import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { addressModule } from "@/features/addresses/address.module";
import {
  addressIdSchema,
  updateAddressSchema,
} from "@/features/addresses/presentation/schemas/address.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type AddressRouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: AddressRouteContext) => {
    const session = await requireAuth();
    const { id } = await context.params;

    const validation = addressIdSchema.safeParse({
      addressId: id,
    });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه آدرس نامعتبر است.",
        statusCode: 400,
      });
    }

    const address = await addressModule.getById.execute({
      userId: session.user.id,
      addressId: validation.data.addressId,
    });

    return successResponse(address);
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: AddressRouteContext) => {
    const session = await requireAuth();
    const { id } = await context.params;

    const idValidation = addressIdSchema.safeParse({
      addressId: id,
    });

    if (!idValidation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه آدرس نامعتبر است.",
        statusCode: 400,
      });
    }

    const validation = updateAddressSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات آدرس نامعتبر است.",
        statusCode: 400,
      });
    }

    const address = await addressModule.update.execute({
      userId: session.user.id,
      addressId: idValidation.data.addressId,
      ...validation.data,
    });

    return successResponse(address, "آدرس با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: AddressRouteContext) => {
    const session = await requireAuth();
    const { id } = await context.params;

    const validation = addressIdSchema.safeParse({
      addressId: id,
    });

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "شناسه آدرس نامعتبر است.",
        statusCode: 400,
      });
    }

    await addressModule.delete.execute({
      userId: session.user.id,
      addressId: validation.data.addressId,
    });

    return successResponse(null, "آدرس با موفقیت حذف شد.");
  },
);