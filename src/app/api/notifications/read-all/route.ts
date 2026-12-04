import { notificationsModule } from "@/features/notifications/notifications.module";
import { requireAuth } from "@/shared/auth/authorization";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const PATCH = withApiHandler(async () => {
  const session = await requireAuth();
  const count = await notificationsModule.manage.markAllAsRead(
    session.user.id,
  );

  return successResponse(
    { updatedCount: count },
    "همه اعلان‌ها خوانده شدند.",
  );
});