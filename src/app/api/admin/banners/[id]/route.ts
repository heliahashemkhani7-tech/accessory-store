import { parseJsonBody } from "@/shared/http/parse-json-body";
import { NextRequest } from "next/server";
import { bannerModule } from "@/features/content/banner.module";
import { mediaModule } from "@/features/media/media.module";
import { updateBannerSchema } from "@/features/content/presentation/schemas/banner.schema";
import { requireAdmin } from "@/shared/auth/authorization";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { successResponse } from "@/shared/http/api-response";
import { withApiHandler } from "@/shared/http/api-handler";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function cleanupBannerImage(url: string) {
  try {
    await mediaModule.deleteByUrl(url);
  } catch (error) {
    console.error("Failed to clean up unused banner media:", error);
  }
}

export const PATCH = withApiHandler(
  async (request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const validation = updateBannerSchema.safeParse(await parseJsonBody(request));

    if (!validation.success) {
      throw new AppError({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "اطلاعات واردشده برای بنر معتبر نیست.",
        statusCode: 400,
      });
    }

    const existingBanner = await bannerModule.getById(id);
    const banner = await bannerModule.update(id, validation.data);

    if (existingBanner.image !== banner.image) {
      await cleanupBannerImage(existingBanner.image);
    }

    return successResponse(banner, "بنر با موفقیت ویرایش شد.");
  },
);

export const DELETE = withApiHandler(
  async (_request: NextRequest, context: RouteContext) => {
    await requireAdmin();

    const { id } = await context.params;
    const existingBanner = await bannerModule.getById(id);

    const banner = await bannerModule.delete(id);

    await cleanupBannerImage(existingBanner.image);

    return successResponse(banner, "بنر با موفقیت حذف شد.");
  },
);
