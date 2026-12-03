import { NextRequest } from "next/server";
import { contactModule } from "@/features/contact/contact.module";
import { contactMessageStatusSchema } from "@/features/contact/presentation/schemas/contact-message.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const statusParam = request.nextUrl.searchParams.get("status");
  let status;

  if (statusParam !== null) {
    const validation = contactMessageStatusSchema.safeParse(statusParam);

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid contact message status.",
        statusCode: 400,
      });
    }

    status = validation.data;
  }

  return successResponse(await contactModule.list(status));
});