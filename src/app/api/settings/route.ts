import { settingsModule } from "@/features/settings/settings.module";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  const settings = await settingsModule.getPublic();

  const data = Object.fromEntries(
    settings.map((setting) => [setting.key, setting.value]),
  );

  return successResponse(data);
});