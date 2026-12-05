import { notificationsModule } from "@/features/notifications/notifications.module";
import { notificationQuerySchema } from "@/features/notifications/presentation/schemas/notification.schema";
import { requireAuth } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async (request: Request) => {
  const session = await requireAuth();

  const searchParams = new URL(request.url).searchParams;
  const result = notificationQuerySchema.safeParse(
    Object.fromEntries(searchParams.entries()),
  );

  if (!result.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: result.error.issues[0]?.message ?? "فیلترهای اعلان معتبر نیستند.",
      statusCode: 400,
    });
  }

  const notifications = await notificationsModule.getNotifications.execute(
    session.user.id,
    result.data,
  );

  return successResponse(notifications);
});