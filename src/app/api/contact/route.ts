import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { contactModule } from "@/features/contact/contact.module";
import { createContactMessageSchema } from "@/features/contact/presentation/schemas/contact-message.schema";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const validation = createContactMessageSchema.safeParse(
    await parseJsonBody(request),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات پیام تماس معتبر نیست.",
      statusCode: 400,
    });
  }

  const contactMessage = await contactModule.create(validation.data);

  return successResponse(
    { id: contactMessage.id },
    "پیام شما با موفقیت ارسال شد.",
    201,
  );
});