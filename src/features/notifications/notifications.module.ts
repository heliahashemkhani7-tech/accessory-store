import { PrismaNotificationRepository } from "./infrastructure/repositories/prisma-notification.repository";
import { GetNotificationsUseCase } from "./application/use-cases/get-notifications.use-case";
import { ManageNotificationsUseCase } from "./application/use-cases/manage-notifications.use-case";
import { ManageNotificationPreferencesUseCase } from "./application/use-cases/manage-notification-preferences.use-case";
import { CreateNotificationUseCase } from "./application/use-cases/create-notification.use-case";
import { CreatePromotionNotificationsUseCase } from "./application/use-cases/create-promotion-notifications.use-case";
import { CreateSystemNotificationUseCase } from "./application/use-cases/create-system-notification.use-case";

const notificationRepository = new PrismaNotificationRepository();

export const notificationsModule = {
  getNotifications: new GetNotificationsUseCase(notificationRepository),
  manage: new ManageNotificationsUseCase(notificationRepository),
  preferences: new ManageNotificationPreferencesUseCase(
    notificationRepository,
  ),
  create: new CreateNotificationUseCase(notificationRepository),
  createForPromotions: new CreatePromotionNotificationsUseCase(notificationRepository),
  createSystemForCustomers: new CreateSystemNotificationUseCase(
    notificationRepository,
  ),
};