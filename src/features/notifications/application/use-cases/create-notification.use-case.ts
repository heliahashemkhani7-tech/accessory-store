import type { CreateNotificationInput } from "../../domain/entities/notification.entity";
import type { NotificationRepository } from "../../domain/repositories/notification.repository";

export class CreateNotificationUseCase {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async execute(input: CreateNotificationInput) {
    return this.notificationRepository.create(input);
  }
}