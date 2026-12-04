import { notificationsModule } from "@/features/notifications/notifications.module";
import { requireAuth } from "@/shared/auth/authorization";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const PATCH = withApiHandler(
  async (_request: Request, context: RouteContext) => {
    const session = await requireAuth();
    const { id } = await context.params;

    const notification = await notificationsModule.manage.markAsRead(
      session.user.id,
      id,
    );

    return successResponse(notification, "اعلان خوانده شد.");
  },
);