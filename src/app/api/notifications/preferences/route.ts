import { parseJsonBody } from "@/shared/http/parse-json-body";
import { notificationsModule } from "@/features/notifications/notifications.module";
import { updateNotificationPreferencesSchema } from "@/features/notifications/presentation/schemas/notification.schema";
import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();
  const preferences = await notificationsModule.preferences.get(
    session.user.id,
  );

  return successResponse(preferences);
});

export const PUT = withApiHandler(async (request: Request) => {
  const session = await requireAuth();
  const body: unknown = await parseJsonBody(request);
  const result = updateNotificationPreferencesSchema.safeParse(body);

  if (!result.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: result.error.issues[0]?.message ?? "تنظیمات اعلان معتبر نیستند.",
      statusCode: 400,
    });
  }

  const preferences = await notificationsModule.preferences.update(
    session.user.id,
    result.data,
  );

  return successResponse(preferences, "تنظیمات اعلان ذخیره شدند.");
});