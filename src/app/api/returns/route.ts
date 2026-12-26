import { returnsModule } from "@/features/returns/returns.module";
import { createReturnRequestSchema } from "@/features/returns/presentation/schemas/return.schema";

import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { parseJsonBody } from "@/shared/http/parse-json-body";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: Request) => {
  const session = await requireAuth();

  const validation = createReturnRequestSchema.safeParse(
    await parseJsonBody(request),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات درخواست مرجوعی معتبر نیست.",
      statusCode: 400,
    });
  }

  const returnRequest = await returnsModule.createRequest.execute({
    userId: session.user.id,
    ...validation.data,
  });

  return successResponse(
    returnRequest,
    "درخواست مرجوعی با موفقیت ثبت شد.",
    201,
  );
});

export const GET = withApiHandler(async () => {
  const session = await requireAuth();

  const requests = await returnsModule.getMyRequests.execute(
    session.user.id,
  );

  return successResponse(requests);
});