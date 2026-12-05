import type {
  UpdateNotificationPreferencesInput,
} from "../../domain/entities/notification-preference.entity";
import type { NotificationRepository } from "../../domain/repositories/notification.repository";

export class ManageNotificationPreferencesUseCase {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async get(userId: string) {
    return this.notificationRepository.getPreferences(userId);
  }

  async update(
    userId: string,
    input: UpdateNotificationPreferencesInput,
  ) {
    return this.notificationRepository.updatePreferences(userId, input);
  }
}