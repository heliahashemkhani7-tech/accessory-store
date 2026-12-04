import type {
  NotificationQuery,
  NotificationRepository,
} from "../../domain/repositories/notification.repository";

export class GetNotificationsUseCase {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async execute(userId: string, query: NotificationQuery) {
    return this.notificationRepository.findMany(userId, query);
  }
}