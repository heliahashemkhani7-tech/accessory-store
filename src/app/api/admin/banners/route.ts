import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { bannerModule } from "@/features/content/banner.module";
import { createBannerSchema } from "@/features/content/presentation/schemas/banner.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  await bannerModule.syncScheduledStatuses();
  return successResponse(await bannerModule.list(true));
});

export const POST = withApiHandler(async (request: NextRequest) => {
  await requireAdmin();

  const validation = createBannerSchema.safeParse(await parseJsonBody(request));

  if (!validation.success) {
    throw new AppError({
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "اطلاعات واردشده برای بنر معتبر نیست.",
      statusCode: 400,
    });
  }

  const banner = await bannerModule.create(validation.data);

  return successResponse(banner, "بنر با موفقیت ایجاد شد.", 201);
});

