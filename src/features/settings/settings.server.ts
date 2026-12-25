import { settingsModule } from "./settings.module";

export async function getPublicStoreSettings(): Promise<Record<string, string>> {
  const settings = await settingsModule.getPublic();

  return Object.fromEntries(
    settings.map((setting) => [
      setting.key,
      typeof setting.value === "string" ? setting.value : "",
    ]),
  );
}