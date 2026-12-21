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

  createForPromotions(
    input: Omit<CreateNotificationInput, "userId">,
  ): Promise<number>;

  createSystemForCustomers(
    input: Pick<CreateNotificationInput, "title" | "message"> & {
      includeAdmins: boolean;
    },
  ): Promise<number>;

  create(
    input: CreateNotificationInput,
  ): Promise<NotificationEntity | null>;
}