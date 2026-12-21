import type { CreateNotificationInput } from "../domain/entities/notification.entity";
import { notificationsModule } from "../notifications.module";

export async function createNotificationSafely(
  input: CreateNotificationInput,
) {
  try {
    await notificationsModule.create.execute(input);
  } catch (error) {
    console.error("[notifications] Failed to create notification:", {
      userId: input.userId,
      type: input.type,
      error,
    });
  }
}