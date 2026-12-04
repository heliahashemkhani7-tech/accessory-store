import type { Prisma } from "@/generated/prisma/client";

export type SettingEntity = {
  id: string;
  key: string;
  value: Prisma.JsonValue;
  description: string | null;
  updatedAt: Date;
};

export type UpsertSettingInput = {
  key: string;
  value: Prisma.InputJsonValue;
  description?: string | null;
};