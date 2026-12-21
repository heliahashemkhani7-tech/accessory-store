import type { CreateNotificationInput } from "../../domain/entities/notification.entity";
import type { NotificationRepository } from "../../domain/repositories/notification.repository";

export class CreatePromotionNotificationsUseCase {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  execute(input: Omit<CreateNotificationInput, "userId">) {
    return this.notificationRepository.createForPromotions(input);
  }
}