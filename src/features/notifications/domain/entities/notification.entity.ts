import type { Prisma } from "@/generated/prisma/client";

export type NotificationType =
  | "ORDER"
  | "PAYMENT"
  | "SHIPPING"
  | "DISCOUNT"
  | "STOCK"
  | "SYSTEM";

export type NotificationEntity = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Prisma.JsonValue | null;
  readAt: Date | null;
  createdAt: Date;
};

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Prisma.InputJsonValue;
  dedupeKey?: string;
};