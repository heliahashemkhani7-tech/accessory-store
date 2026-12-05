import { NextRequest } from "next/server";
import { z } from "zod";
import { contactModule } from "@/features/contact/contact.module";
import { updateContactMessageSchema } from "@/features/contact/presentation/schemas/contact-message.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const GET = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid contact message ID.",
        statusCode: 400,
      });
    }

    return successResponse(await contactModule.getById(id));
  },
);

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid contact message ID.",
        statusCode: 400,
      });
    }

    const validation = updateContactMessageSchema.safeParse(
      await request.json(),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid contact message data.",
        statusCode: 400,
      });
    }

    const contactMessage = await contactModule.update(id, validation.data);

    return successResponse(
      contactMessage,
      "Contact message updated successfully.",
    );
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;

    if (!z.string().trim().min(1).safeParse(id).success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid contact message ID.",
        statusCode: 400,
      });
    }

    const contactMessage = await contactModule.delete(id);

    return successResponse(
      contactMessage,
      "Contact message deleted successfully.",
    );
  },
);