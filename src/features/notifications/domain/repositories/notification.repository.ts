import type {
  CreateNotificationInput,
  NotificationEntity,
} from "../entities/notification.entity";
import type {
  NotificationPreferenceEntity,
  UpdateNotificationPreferencesInput,
} from "../entities/notification-preference.entity";

export type NotificationQuery = {
  page: number;
  pageSize: number;
  unreadOnly: boolean;
};

export interface NotificationRepository {
  findMany(
    userId: string,
    query: NotificationQuery,
  ): Promise<{ items: NotificationEntity[]; total: number }>;

  countUnread(userId: string): Promise<number>;

  markAsRead(
    userId: string,
    notificationId: string,
  ): Promise<NotificationEntity | null>;

  markAllAsRead(userId: string): Promise<number>;

  getPreferences(userId: string): Promise<NotificationPreferenceEntity>;

  updatePreferences(
    userId: string,
    input: UpdateNotificationPreferencesInput,
  ): Promise<NotificationPreferenceEntity>;

  create(
    input: CreateNotificationInput,
  ): Promise<NotificationEntity | null>;
}