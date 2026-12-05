import type { SettingEntity, UpsertSettingInput } from "../entities/setting.entity";

export interface SettingRepository {
  findMany(): Promise<SettingEntity[]>;
  findByKeys(keys: string[]): Promise<SettingEntity[]>;
  upsertMany(settings: UpsertSettingInput[]): Promise<SettingEntity[]>;
}