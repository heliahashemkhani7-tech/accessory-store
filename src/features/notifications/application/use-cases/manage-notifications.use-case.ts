import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import type { NotificationRepository } from "../../domain/repositories/notification.repository";

export class ManageNotificationsUseCase {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async countUnread(userId: string) {
    return this.notificationRepository.countUnread(userId);
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await this.notificationRepository.markAsRead(
      userId,
      notificationId,
    );

    if (!notification) {
      throw new AppError({
        code: ERROR_CODES.NOT_FOUND,
        message: "اعلان موردنظر پیدا نشد.",
        statusCode: 404,
      });
    }

    return notification;
  }

  async markAllAsRead(userId: string) {
    return this.notificationRepository.markAllAsRead(userId);
  }
}