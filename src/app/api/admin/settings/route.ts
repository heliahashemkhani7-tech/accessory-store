import { parseJsonBody } from "@/shared/http/parse-json-body";
import { settingsModule } from "@/features/settings/settings.module";
import { updateSettingsSchema } from "@/features/settings/presentation/schemas/setting.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();

  const settings = await settingsModule.getAll();

  return successResponse(settings);
});

export const PUT = withApiHandler(async (request: Request) => {
  await requireAdmin();

  const body: unknown = await parseJsonBody(request);
  const result = updateSettingsSchema.safeParse(body);

  if (!result.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: result.error.issues[0]?.message ?? "اطلاعات تنظیمات معتبر نیست.",
      statusCode: 400,
    });
  }

  const settings = await settingsModule.upsertMany(result.data.settings);

  return successResponse(settings, "تنظیمات با موفقیت ذخیره شدند.");
});