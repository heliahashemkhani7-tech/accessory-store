import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";

import { notificationsModule } from "@/features/notifications/notifications.module";
import { createSystemNotificationSchema } from "@/features/notifications/presentation/schemas/notification.schema";

import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const body = await parseJsonBody(request);
  const validation = createSystemNotificationSchema.safeParse(body);

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "عنوان یا متن اعلان معتبر نیست.",
      statusCode: 400,
    });
  }

  const recipientCount =
    await notificationsModule.createSystemForCustomers.execute(
      validation.data,
    );

  return successResponse(
    { recipientCount },
    recipientCount > 0
      ? `اعلان برای ${recipientCount.toLocaleString("fa-IR")} حساب ارسال شد.`
      : "هیچ حسابی برای دریافت اعلان وجود ندارد.",
    201,
  );
});