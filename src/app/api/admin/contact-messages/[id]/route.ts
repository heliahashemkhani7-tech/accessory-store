import { parseJsonBody } from "@/shared/http/parse-json-body";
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
        message: "شناسه پیام تماس معتبر نیست.",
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
        message: "شناسه پیام تماس معتبر نیست.",
        statusCode: 400,
      });
    }

    const validation = updateContactMessageSchema.safeParse(
      await parseJsonBody(request),
    );

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات پیام تماس معتبر نیست.",
        statusCode: 400,
      });
    }

    const contactMessage = await contactModule.update(id, validation.data);

    return successResponse(
      contactMessage,
      "پیام تماس با موفقیت ویرایش شد.",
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
        message: "شناسه پیام تماس معتبر نیست.",
        statusCode: 400,
      });
    }

    const contactMessage = await contactModule.delete(id);

    return successResponse(
      contactMessage,
      "پیام تماس با موفقیت حذف شد.",
    );
  },
);