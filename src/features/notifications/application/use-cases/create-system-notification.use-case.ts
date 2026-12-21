import type { NotificationRepository } from "../../domain/repositories/notification.repository";

type CreateSystemNotificationInput = {
  title: string;
  message: string;
  includeAdmins: boolean;
};

export class CreateSystemNotificationUseCase {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  execute(input: CreateSystemNotificationInput) {
    return this.notificationRepository.createSystemForCustomers(input);
  }
}