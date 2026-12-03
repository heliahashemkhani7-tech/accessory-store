import { NextRequest } from "next/server";
import { contactModule } from "@/features/contact/contact.module";
import { createContactMessageSchema } from "@/features/contact/presentation/schemas/contact-message.schema";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  const validation = createContactMessageSchema.safeParse(
    await request.json(),
  );

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid contact message data.",
      statusCode: 400,
    });
  }

  const contactMessage = await contactModule.create(validation.data);

  return successResponse(
    { id: contactMessage.id },
    "Contact message submitted successfully.",
    201,
  );
});