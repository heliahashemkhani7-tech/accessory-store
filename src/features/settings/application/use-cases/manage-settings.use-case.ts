import type { SettingRepository } from "../../domain/repositories/setting.repository";
import type { UpsertSettingInput } from "../../domain/entities/setting.entity";

export const PUBLIC_SETTING_KEYS = [
  "store.name",
  "store.description",
  "store.logo",
  "contact.phone",
  "contact.email",
  "contact.address",
  "social.instagram",
  "social.telegram",
  "social.whatsapp",
  "seo.title",
  "seo.description",
] as const;

export class ManageSettingsUseCase {
  constructor(private readonly settingRepository: SettingRepository) {}

  async getAll() {
    return this.settingRepository.findMany();
  }

  async getPublic() {
    return this.settingRepository.findByKeys([...PUBLIC_SETTING_KEYS]);
  }

  async upsertMany(settings: UpsertSettingInput[]) {
    return this.settingRepository.upsertMany(settings);
  }
}