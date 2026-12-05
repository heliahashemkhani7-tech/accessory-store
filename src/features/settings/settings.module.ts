import { ManageSettingsUseCase } from "./application/use-cases/manage-settings.use-case";
import { PrismaSettingRepository } from "./infrastructure/repositories/prisma-setting.repository";

const settingRepository = new PrismaSettingRepository();

export const settingsModule = new ManageSettingsUseCase(settingRepository);