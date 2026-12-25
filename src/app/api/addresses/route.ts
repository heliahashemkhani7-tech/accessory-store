import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { addressModule } from "@/features/addresses/address.module";
import { createAddressSchema } from "@/features/addresses/presentation/schemas/address.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();

  const addresses = await addressModule.list.execute(session.user.id);

  return successResponse(addresses);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  const session = await requireAuth();

  const validation = createAddressSchema.safeParse(
    await parseJsonBody(request),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات آدرس نامعتبر است.",
      statusCode: 400,
    });
  }

  const address = await addressModule.create.execute({
    userId: session.user.id,
    ...validation.data,
  });

  return successResponse(address, "آدرس با موفقیت ثبت شد.", 201);
});