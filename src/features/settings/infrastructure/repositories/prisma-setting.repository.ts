import { prisma } from "@/shared/database/prisma";
import type { SettingRepository } from "../../domain/repositories/setting.repository";
import type { SettingEntity, UpsertSettingInput } from "../../domain/entities/setting.entity";

export class PrismaSettingRepository implements SettingRepository {
  async findMany(): Promise<SettingEntity[]> {
    return prisma.setting.findMany({
      orderBy: { key: "asc" },
    });
  }

  async findByKeys(keys: string[]): Promise<SettingEntity[]> {
    if (keys.length === 0) return [];

    return prisma.setting.findMany({
      where: {
        key: { in: keys },
      },
      orderBy: { key: "asc" },
    });
  }

  async upsertMany(settings: UpsertSettingInput[]): Promise<SettingEntity[]> {
    return Promise.all(
      settings.map((setting) =>
        prisma.setting.upsert({
          where: { key: setting.key },
          create: {
            key: setting.key,
            value: setting.value,
            description: setting.description ?? null,
          },
          update: {
            value: setting.value,
            ...(setting.description !== undefined && {
              description: setting.description,
            }),
          },
        }),
      ),
    );
  }
}