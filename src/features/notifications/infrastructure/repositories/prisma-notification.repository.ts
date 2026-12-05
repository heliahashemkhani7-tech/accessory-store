import { prisma } from "@/shared/database/prisma";
import { Prisma } from "@/generated/prisma/client";
import type {
  CreateNotificationInput,
} from "../../domain/entities/notification.entity";
import type {
  UpdateNotificationPreferencesInput,
} from "../../domain/entities/notification-preference.entity";
import type {
  NotificationQuery,
  NotificationRepository,
} from "../../domain/repositories/notification.repository";

export class PrismaNotificationRepository implements NotificationRepository {
  async findMany(userId: string, query: NotificationQuery) {
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(query.unreadOnly ? { readAt: null } : {}),
    };

    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      prisma.notification.count({ where }),
    ]);

    return { items, total };
  }

  async countUnread(userId: string) {
    return prisma.notification.count({
      where: { userId, readAt: null },
    });
  }

  async markAsRead(userId: string, notificationId: string) {
    await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    return prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });
  }

  async markAllAsRead(userId: string) {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    return result.count;
  }

  async getPreferences(userId: string) {
    return prisma.notificationPreference.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async updatePreferences(
    userId: string,
    input: UpdateNotificationPreferencesInput,
  ) {
    return prisma.notificationPreference.upsert({
      where: { userId },
      create: {
        userId,
        ...input,
      },
      update: input,
    });
  }

  async create(input: CreateNotificationInput) {
    const preferences = await this.getPreferences(input.userId);

    const enabled = {
      ORDER: preferences.orderUpdates,
      PAYMENT: preferences.paymentUpdates,
      SHIPPING: preferences.shippingUpdates,
      DISCOUNT: preferences.promotions,
      SYSTEM: true,
    }[input.type];

    if (!enabled) return null;

    return prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        ...(input.data !== undefined ? { data: input.data } : {}),
      },
    });
  }
}