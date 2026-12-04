import { notificationsModule } from "@/features/notifications/notifications.module";
import { requireAuth } from "@/shared/auth/authorization";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const session = await requireAuth();
  const count = await notificationsModule.manage.countUnread(session.user.id);

  return successResponse({ count });
});